import { NextResponse } from "next/server";
import { z } from "zod";
import { extractResumeProfile, extractResumeProfileFromPdf } from "@/lib/resume-extractor";

const schema = z.object({
  filename: z.string().optional(),
  rawText: z.string().optional(),
  pdfBase64: z.string().optional(),
  mimeType: z.string().optional()
});

const maxPdfBase64Length = 24 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const payload = schema.parse(await request.json());
    const isPdf = payload.mimeType === "application/pdf" || payload.filename?.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      if (!payload.pdfBase64) {
        return NextResponse.json({ error: "Upload a PDF file or paste resume text before extracting." }, { status: 400 });
      }

      if (payload.pdfBase64.length > maxPdfBase64Length) {
        return NextResponse.json({ error: "PDF is too large for direct Claude extraction. Use a smaller resume PDF or paste the text." }, { status: 400 });
      }
    } else if (!payload.rawText || payload.rawText.trim().length < 20) {
      return NextResponse.json({ error: "Resume text is too short to extract." }, { status: 400 });
    }

    const profile = isPdf
      ? await extractResumeProfileFromPdf(payload.pdfBase64!, payload.filename)
      : await extractResumeProfile(payload.rawText!);

    return NextResponse.json({
      ...profile,
      filename: payload.filename,
      mimeType: payload.mimeType,
      note:
        profile.extractionError
          ? `${profile.extractionError} Local fallback extraction was used.`
          : profile.extractionMode === "placeholder"
          ? "Local placeholder extraction used because no configured LLM key is available. Add ANTHROPIC_API_KEY or OPENAI_API_KEY for LLM extraction."
          : profile.extractionMode === "anthropic"
            ? "Extracted with Claude."
            : "Extracted with OpenAI."
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0]?.message ?? "Invalid resume payload" }, { status: 400 });
    }

    console.error(error);
    return NextResponse.json({ error: "Could not extract resume profile." }, { status: 500 });
  }
}
