import { NextRequest, NextResponse } from "next/server";
import { getTenantContext } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_PDF_SIZE = 25 * 1024 * 1024; // 25MB

export async function POST(req: NextRequest) {
  const context = await getTenantContext();
  if (!context) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
    }

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const maxSize = isPdf ? MAX_PDF_SIZE : MAX_IMAGE_SIZE;

    if (file.size > maxSize) {
      const maxMb = isPdf ? "25MB" : "10MB";
      return NextResponse.json(
        { error: `O arquivo excede o limite máximo permitido de ${maxMb}.` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload via stream/buffer para o Cloudinary
    const uploadResult = await new Promise<any>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `diario-de-obra/${context.tenant.slug || context.tenant.id}`,
          resource_type: isPdf ? "raw" : "image",
          format: isPdf ? "pdf" : undefined,
          transformation: isPdf ? undefined : [{ quality: "auto", fetch_format: "auto" }],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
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
    });
  } catch (error: any) {
    console.error("Erro no upload Cloudinary:", error);
    return NextResponse.json(
      { error: "Erro ao enviar arquivo para o storage em nuvem.", details: error.message },
      { status: 500 }
    );
  }
}
