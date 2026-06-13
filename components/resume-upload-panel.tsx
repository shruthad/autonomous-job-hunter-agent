"use client";

import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileUp, Loader2, Sparkles } from "lucide-react";

const defaultText = "";

const browserReadableResumeTypes = new Set(["text/plain", "text/markdown"]);

function isBrowserReadableResume(file: File) {
  const name = file.name.toLowerCase();

  return browserReadableResumeTypes.has(file.type) || name.endsWith(".txt") || name.endsWith(".md");
}

function isPdfResume(file: File) {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

function arrayBufferToBase64(buffer: ArrayBuffer) {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const chunkSize = 8192;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.slice(index, index + chunkSize));
  }

  return btoa(binary);
}

export function ResumeUploadPanel({
  initialTargetRole = "",
  initialTotalExperienceYears = null
}: {
  initialTargetRole?: string | null;
  initialTotalExperienceYears?: number | null;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [content, setContent] = useState(defaultText);
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [headline, setHeadline] = useState<string | null>(null);
  const [label, setLabel] = useState("Primary resume");
  const [targetRole, setTargetRole] = useState(initialTargetRole ?? "");
  const [totalExperienceYears, setTotalExperienceYears] = useState(initialTotalExperienceYears?.toString() ?? "");
  const [status, setStatus] = useState<"idle" | "extracting" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function extractProfile(rawText: string, filename = label, mimeType?: string, pdfBase64?: string) {
    const response = await fetch("/api/profile/resume/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename,
        mimeType,
        rawText,
        pdfBase64
      })
    });
    const body = await response.json();

    if (!response.ok) {
      throw new Error(body.error ?? "Extraction failed");
    }

    setContent(body.extractedText ?? rawText);
    setExtractedSkills(Array.isArray(body.skills) ? body.skills : []);
    setHeadline(body.headline ?? null);
    setTargetRole(body.targetRole ?? targetRole);
    setMessage(body.note ?? "Resume extracted. Review it, then save the profile.");
  }

  async function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setStatus("extracting");
    setMessage(null);
    setLabel(file.name.replace(/\.[^.]+$/, "") || "Uploaded resume");

    try {
      if (isPdfResume(file)) {
        if (file.size > 18 * 1024 * 1024) {
          setStatus("error");
          setMessage("This PDF is too large for direct Claude extraction. Use a smaller resume PDF or paste the resume text.");
          return;
        }

        const pdfBase64 = arrayBufferToBase64(await file.arrayBuffer());
        setContent(`Extracting ${file.name} with Claude PDF document extraction...`);
        await extractProfile("", file.name, file.type || "application/pdf", pdfBase64);
        setStatus("idle");
        return;
      }

      if (!isBrowserReadableResume(file)) {
        setContent(`Paste the text content from ${file.name} here, then click Extract profile.`);
        setExtractedSkills([]);
        setHeadline(null);
        setStatus("idle");
        setMessage("DOC/DOCX extraction is not supported yet. Paste the resume text here so Claude can extract it accurately.");
        return;
      }

      const text = await file.text();
      const cleaned = text.replace(/\s+/g, " ").trim();

      if (cleaned.length < 120) {
        setContent(`Paste the full text content from ${file.name} here, then click Extract profile.`);
        setExtractedSkills([]);
        setHeadline(null);
        setStatus("idle");
        setMessage("The uploaded file did not contain enough readable resume text. Paste the resume text here before extracting.");
        return;
      }

      await extractProfile(
        cleaned,
        file.name,
        file.type
      );
      setStatus("idle");
    } catch {
      setStatus("error");
      setMessage("Could not extract this file. Paste the resume text manually.");
    }
  }

  async function extractCurrentText() {
    if (content.trim().length < 40) {
      setStatus("error");
      setMessage("Paste more resume text before extracting the profile.");
      return;
    }

    setStatus("extracting");
    setMessage(null);

    try {
      await extractProfile(content);
      setStatus("idle");
    } catch {
      setStatus("error");
      setMessage("Could not extract this resume text. Check your Claude/OpenAI key or try again.");
    }
  }

  async function saveResume() {
    setStatus("saving");
    setMessage(null);

    const response = await fetch("/api/profile/resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label,
        targetRole,
        totalExperienceYears: totalExperienceYears.trim() ? Number(totalExperienceYears) : null,
        content
      })
    });
    const body = await response.json();

    if (!response.ok) {
      setStatus("error");
      setMessage(body.error ?? "Could not save resume.");
      return;
    }

    setStatus("saved");
    setExtractedSkills(Array.isArray(body.extracted?.skills) ? body.extracted.skills : extractedSkills);
    setHeadline(body.extracted?.headline ?? headline);
    setMessage("Resume profile saved. Recommendations now use this resume, including experience-year eligibility.");
  }

  return (
    <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-moss">Resume intake</p>
          <h2 className="mt-1 text-lg font-semibold text-ink">Upload resume and extract profile</h2>
          <p className="mt-1 text-sm leading-6 text-ink/60">
            Your resume powers job recommendations, match scores, and skill-gap suggestions.
          </p>
        </div>
        <FileUp className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
      </div>

      <div className="mt-5 grid gap-4">
        <input ref={inputRef} type="file" accept=".txt,.md,.pdf,.doc,.docx" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex min-h-28 flex-col items-center justify-center rounded-lg border border-dashed border-ink/20 bg-mist/50 px-4 py-5 text-center hover:border-coral/50"
        >
          <FileUp className="h-6 w-6 text-coral" aria-hidden="true" />
          <span className="mt-2 text-sm font-semibold text-ink">Upload resume</span>
          <span className="mt-1 text-xs leading-5 text-ink/55">PDF uses Claude document extraction. TXT/MD uses text extraction. DOCX still needs pasted text.</span>
        </button>

        <div className="grid gap-3 md:grid-cols-[1fr_14rem]">
          <label className="block">
            <span className="text-sm font-semibold text-ink">Target role</span>
            <input
              value={targetRole}
              onChange={(event) => setTargetRole(event.target.value)}
              placeholder="Target role for matching"
              className="mt-2 w-full rounded-md border border-ink/15 px-3 py-2 text-sm outline-none focus:border-moss"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-ink">Total experience</span>
            <input
              value={totalExperienceYears}
              onChange={(event) => setTotalExperienceYears(event.target.value)}
              inputMode="decimal"
              placeholder="3"
              className="mt-2 w-full rounded-md border border-ink/15 px-3 py-2 text-sm outline-none focus:border-moss"
            />
            <span className="mt-1 block text-xs leading-5 text-ink/50">Uses +1/-1 year buffer for jobs.</span>
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-semibold text-ink">Extracted resume text</span>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={9}
            placeholder="Paste resume text here, or upload a TXT/MD/PDF resume."
            className="mt-2 w-full resize-y rounded-md border border-ink/15 px-3 py-2 text-sm leading-6 outline-none focus:border-moss"
          />
        </label>
        {headline || extractedSkills.length ? (
          <div className="rounded-md border border-ink/10 bg-mist/60 p-3">
            {headline ? <p className="text-sm font-semibold text-ink">{headline}</p> : null}
            {extractedSkills.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {extractedSkills.slice(0, 12).map((skill) => (
                  <span key={skill} className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-ink/70">
                    {skill}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {message ? (
        <div className={`mt-4 flex items-start gap-2 rounded-md p-3 text-sm ${status === "error" ? "bg-rose-50 text-rose-700" : "bg-moss/10 text-moss"}`}>
          {status === "error" ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          {message}
        </div>
      ) : null}

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={extractCurrentText}
          disabled={status === "saving" || status === "extracting"}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-ink/15 px-4 py-2 text-sm font-semibold text-ink hover:border-coral hover:text-coral disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "extracting" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Extract profile
        </button>
        <button
          type="button"
          onClick={saveResume}
          disabled={status === "saving" || status === "extracting"}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-coral disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "saving" || status === "extracting" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Save resume profile
        </button>
      </div>
    </section>
  );
}
