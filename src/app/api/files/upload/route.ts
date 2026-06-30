import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { files } from "@/db/schema";
import { auth } from "@/lib/auth";

const MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  "application/msword", // .doc
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];
const RESUME_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
];

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const context = (formData.get("context") as string | null) || "general"; // "resume" | "logo" | "general"

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Enforce 3 MB size limit
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: `File is too large. Maximum allowed size is 3 MB. Your file is ${(file.size / 1024 / 1024).toFixed(1)} MB.` },
        { status: 400 }
      );
    }

    // Validate mime type for resume uploads
    if (context === "resume" && !RESUME_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PDF and Word documents (.pdf, .doc, .docx) are accepted for resumes." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString("base64");

    const [inserted] = await db
      .insert(files)
      .values({
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        data: base64Data,
      })
      .returning({ id: files.id });

    return NextResponse.json({
      success: true,
      fileId: inserted.id,
      name: file.name,
      mimeType: file.type,
      url: `/api/files/${inserted.id}`,
    });
  } catch (error: any) {
    console.error("File upload error:", error);
    return NextResponse.json({ error: error.message || "Failed to upload file" }, { status: 500 });
  }
}
