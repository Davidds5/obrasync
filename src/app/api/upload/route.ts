import { NextRequest, NextResponse } from "next/server";
import { getTenantContext } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError } from "@/lib/api-response";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_PDF_SIZE = 25 * 1024 * 1024; // 25MB

type AllowedFileType = "jpeg" | "png" | "webp" | "pdf";

/**
 * Valida a assinatura real dos primeiros bytes do arquivo (Magic Bytes)
 * prevenindo ataques de spoofing de extensão/MIME type.
 */
function detectMagicBytes(buffer: Buffer): AllowedFileType | null {
  if (buffer.length < 4) return null;

  // JPEG / JPG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 (\x89PNG)
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "png";
  }

  // WebP: RIFF (bytes 0-3) .... WEBP (bytes 8-11)
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return "webp";
  }

  // PDF: 25 50 44 46 (%PDF)
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  ) {
    return "pdf";
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    // 🛡️ Limite de 20 uploads por minuto por IP para prevenir abuso de storage e largura de banda
    const rate = await checkRateLimit(req, { limit: 20, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Muitas tentativas de upload em pouco tempo. Por favor, aguarde 1 minuto." },
        { status: 429 }
      );
    }

    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 🛡️ Validação Real de Magic Bytes
    const detectedType = detectMagicBytes(buffer);
    if (!detectedType) {
      return NextResponse.json(
        {
          error:
            "Formato de arquivo inválido ou não suportado. Apenas imagens JPEG, PNG, WEBP ou documentos PDF reais são permitidos.",
        },
        { status: 400 }
      );
    }

    const isPdf = detectedType === "pdf";
    const maxSize = isPdf ? MAX_PDF_SIZE : MAX_IMAGE_SIZE;

    if (file.size > maxSize) {
      const maxMb = isPdf ? "25MB" : "10MB";
      return NextResponse.json(
        { error: `O arquivo excede o limite máximo permitido de ${maxMb}.` },
        { status: 400 }
      );
    }

    // Upload via stream/buffer para o Cloudinary
    interface CloudinaryUploadResponse {
      secure_url: string;
      public_id: string;
    }

    const uploadResult = await new Promise<CloudinaryUploadResponse>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `diario-de-obra/${context.tenant.slug || context.tenant.id}`,
          resource_type: isPdf ? "raw" : "image",
          format: isPdf ? "pdf" : undefined,
          transformation: isPdf ? undefined : [{ quality: "auto", fetch_format: "auto" }],
        },
        (error, result) => {
          if (error || !result) reject(error || new Error("Erro no upload do Cloudinary"));
          else resolve(result as unknown as CloudinaryUploadResponse);
        }
      );
      uploadStream.end(buffer);
    });

    return NextResponse.json({
      success: true,
      url: uploadResult.secure_url,
      fileName: file.name,
      fileSize: file.size,
      publicId: uploadResult.public_id,
      detectedType,
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao enviar arquivo para o storage em nuvem.");
  }
}

