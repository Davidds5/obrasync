import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, clearSessionCookie, comparePassword } from "@/lib/auth";
import { prismaAdmin } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError, validateBody } from "@/lib/api-response";
import { deleteAccountSchema } from "@/lib/validations";
import { deleteCloudinaryAsset, extractPublicId } from "@/lib/cloudinary";
import { parseImagesJson } from "@/lib/json-parser";
import { USER_ROLES } from "@/types";

export const dynamic = "force-dynamic";

/**
 * DELETE /api/account
 * 🛡️ Direito de Exclusão Definitiva de Dados (LGPD Artigo 18, VI)
 * 
 * Ordem de execução para OWNER:
 * 1. Cancelar assinatura ativa no Stripe (se falhar, aborta tudo).
 * 2. Transação atômica no banco: remove tenant, usuários, obras, etapas, relatos e documentos.
 * 3. Pós-commit: remove assets do Cloudinary (falhas são registradas em PendingAssetCleanup).
 * 4. Revoga e limpa cookies de sessão.
 */
export async function DELETE(req: NextRequest) {
  try {
    // Limite estrito de 5 requisições por hora para operações destrutivas
    const rate = await checkRateLimit(req, { limit: 5, windowMs: 60 * 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Muitas tentativas. Por favor, aguarde antes de tentar novamente." },
        { status: 429 }
      );
    }

    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const rawBody = await req.json().catch(() => ({}));
    const validation = validateBody(deleteAccountSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const { password, confirmationText } = validation.data;

    // Buscar dados do usuário no banco
    const dbUser = await prismaAdmin.user.findUnique({
      where: { id: currentUser.userId },
      include: { tenant: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    // Validação da confirmação de segurança (senha correta ou texto "EXCLUIR")
    if (password) {
      if (!dbUser.passwordHash) {
        return NextResponse.json(
          { error: "Conta sem senha cadastrada. Digite 'EXCLUIR' para confirmar." },
          { status: 400 }
        );
      }
      const isPasswordValid = await comparePassword(password, dbUser.passwordHash);
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: "Senha incorreta. Não foi possível confirmar a exclusão." },
          { status: 400 }
        );
      }
    } else if (confirmationText !== "EXCLUIR") {
      return NextResponse.json(
        { error: "Texto de confirmação incorreto. Digite 'EXCLUIR' exatamente em maiúsculas." },
        { status: 400 }
      );
    }

    const isOwner = dbUser.role === USER_ROLES.OWNER && Boolean(dbUser.tenantId);
    const tenantId = dbUser.tenantId;

    if (isOwner && tenantId && dbUser.tenant) {
      // 1. CANCELAR ASSINATURA NO STRIPE (SE HOUVER)
      const subscriptionId = dbUser.tenant.stripeSubscriptionId;
      if (subscriptionId && stripe) {
        try {
          await stripe.subscriptions.cancel(subscriptionId);
          console.log("[Account Deletion] Assinatura cancelada no Stripe:", subscriptionId);
        } catch (stripeErr: unknown) {
          const errMsg = stripeErr instanceof Error ? stripeErr.message : String(stripeErr);
          const isAlreadyCanceled =
            errMsg.toLowerCase().includes("canceled") ||
            errMsg.toLowerCase().includes("already canceled") ||
            errMsg.toLowerCase().includes("no such subscription");

          if (!isAlreadyCanceled) {
            console.error("[Account Deletion FATAL] Falha ao cancelar assinatura no Stripe:", stripeErr);
            return NextResponse.json(
              {
                error:
                  "Não foi possível cancelar sua assinatura no Stripe. A conta NÃO foi excluída para evitar cobranças futuras desvinculadas. Contate o suporte.",
              },
              { status: 500 }
            );
          }
        }
      }

      // 2. COLETAR ASSETS REMOTOS NO CLOUDINARY PARA EXCLUSÃO PÓS-COMMIT
      const [projects, updates, documents] = await Promise.all([
        prismaAdmin.project.findMany({
          where: { tenantId },
          select: { coverImageUrl: true },
        }),
        prismaAdmin.projectUpdate.findMany({
          where: { project: { tenantId } },
          select: { imagesJson: true },
        }),
        prismaAdmin.document.findMany({
          where: { project: { tenantId } },
          select: { fileUrl: true, type: true },
        }),
      ]);

      const assetsToDelete: Array<{ url: string; type: "image" | "raw" }> = [];

      for (const p of projects) {
        if (p.coverImageUrl && p.coverImageUrl.includes("cloudinary.com")) {
          assetsToDelete.push({ url: p.coverImageUrl, type: "image" });
        }
      }

      for (const u of updates) {
        const imgs = parseImagesJson(u.imagesJson);
        for (const img of imgs) {
          if (img.includes("cloudinary.com")) {
            assetsToDelete.push({ url: img, type: "image" });
          }
        }
      }

      for (const d of documents) {
        if (d.fileUrl && d.fileUrl.includes("cloudinary.com")) {
          const resType = d.type === "BLUEPRINT" || d.fileUrl.endsWith(".pdf") ? "raw" : "image";
          assetsToDelete.push({ url: d.fileUrl, type: resType });
        }
      }

      // 3. TRANSAÇÃO ATÔMICA PRISMA: EXPURGO EM CASCATA DE DADOS DO TENANT
      await prismaAdmin.$transaction(async (tx) => {
        // Remove logs de acesso do escritório
        await tx.accessLog.deleteMany({ where: { tenantId } });
        // Remove convites
        await tx.invite.deleteMany({ where: { tenantId } });
        // Remove documentos
        await tx.document.deleteMany({ where: { project: { tenantId } } });
        // Remove relatos de diário
        await tx.projectUpdate.deleteMany({ where: { project: { tenantId } } });
        // Remove etapas
        await tx.stage.deleteMany({ where: { project: { tenantId } } });
        // Remove obras
        await tx.project.deleteMany({ where: { tenantId } });
        // Remove todos os usuários do escritório
        await tx.user.deleteMany({ where: { tenantId } });
        // Remove o escritório/tenant
        await tx.tenant.delete({ where: { id: tenantId } });
      });

      // 4. PÓS-COMMIT: APAGAR ASSETS NO CLOUDINARY (FALHA REGISTRADA EM PendingAssetCleanup)
      for (const asset of assetsToDelete) {
        const publicId = extractPublicId(asset.url);
        if (!publicId) continue;

        try {
          const success = await deleteCloudinaryAsset(asset.url, asset.type);
          if (!success) {
            await prismaAdmin.pendingAssetCleanup.create({
              data: {
                publicId,
                assetType: asset.type,
                attempts: 1,
                error: "Falha inicial no destroy do Cloudinary",
              },
            });
          }
        } catch (err: unknown) {
          const errMessage = err instanceof Error ? err.message : String(err);
          await prismaAdmin.pendingAssetCleanup.create({
            data: {
              publicId,
              assetType: asset.type,
              attempts: 1,
              error: errMessage,
            },
          });
        }
      }
    } else {
      // USUÁRIO NÃO-OWNER (COLABORADOR/STAFF):
      // Anonimiza autoria de relatos para manter histórico da obra e remove o usuário
      await prismaAdmin.$transaction(async (tx) => {
        await tx.projectUpdate.updateMany({
          where: { authorId: dbUser.id },
          data: { authorId: null },
        });
        await tx.user.delete({ where: { id: dbUser.id } });
      });
    }

    // 5. ENCERRAR SESSÃO & LIMPAR COOKIES
    await clearSessionCookie();

    // 6. LOG DE AUDITORIA SEM DADOS PESSOAIS
    console.log("[Audit LGPD] Conta e dados pessoais expurgados definitivamente em conformidade com o Artigo 18 da LGPD.");

    return NextResponse.json({
      success: true,
      message: "Sua conta e todos os dados associados foram excluídos definitivamente da plataforma.",
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao processar exclusão definitiva da conta.");
  }
}

