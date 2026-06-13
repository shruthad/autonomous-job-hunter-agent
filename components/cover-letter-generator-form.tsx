"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, PenLine, Save, Sparkles } from "lucide-react";

type ApplicationOption = {
  id: string;
  status: string;
  resumeVersion: string | null;
  coverLetterVersion: string | null;
  job: {
    title: string;
    company: string;
    fitScore: number | null;
  };
  resume: {
    label: string;
  } | null;
  coverLetters: {
    id: string;
    title: string;
    version: string;
    content: string;
  }[];
};

type Draft = {
  applicationId: string;
  title: string;
  version: string;
  content: string;
};

export function CoverLetterGeneratorForm({ applications }: { applications: ApplicationOption[] }) {
  const [selectedId, setSelectedId] = useState(applications[0]?.id ?? "");
  const [tone, setTone] = useState("professional");
  const [length, setLength] = useState("standard");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [content, setContent] = useState("");
  const [version, setVersion] = useState("");
  const [title, setTitle] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const selectedApplication = useMemo(
    () => applications.find((application) => application.id === selectedId) ?? applications[0],
    [applications, selectedId]
  );

  async function generateDraft() {
    setIsGenerating(true);
    setError(null);
    setSavedMessage(null);

    const response = await fetch("/api/cover-letters/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId: selectedId, tone, length })
    });
    const body = await response.json();
    setIsGenerating(false);

    if (!response.ok) {
      setError(body.error ?? "Could not generate cover letter.");
      return;
    }

    setDraft(body);
    setTitle(body.title);
    setVersion(body.version);
    setContent(body.content);
  }

  async function saveDraft() {
    setIsSaving(true);
    setError(null);
    setSavedMessage(null);

    const response = await fetch("/api/cover-letters/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicationId: draft?.applicationId ?? selectedId,
        title,
        version,
        content
      })
    });
    const body = await response.json();
    setIsSaving(false);

    if (!response.ok) {
      setError(body.error ?? "Could not save cover letter.");
      return;
    }

    setSavedMessage(`Saved ${body.coverLetter.version} to the tracker.`);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-moss">Generator controls</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">Create a tailored letter</h2>
            <p className="mt-1 text-sm leading-6 text-ink/60">
              Select a tracked application, choose the tone, generate a draft, then edit before saving.
            </p>
          </div>
          <PenLine className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
        </div>

        <div className="mt-5 grid gap-4">
          <label className="block">
            <span className="text-sm font-semibold text-ink">Application</span>
            <select
              value={selectedId}
              onChange={(event) => {
                setSelectedId(event.target.value);
                setDraft(null);
                setContent("");
                setSavedMessage(null);
              }}
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            >
              {applications.map((application) => (
                <option key={application.id} value={application.id}>
                  {application.job.title} at {application.job.company}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-ink">Tone</span>
              <select
                value={tone}
                onChange={(event) => setTone(event.target.value)}
                className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
              >
                <option value="professional">Professional</option>
                <option value="concise">Concise</option>
                <option value="warm">Warm</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-ink">Length</span>
              <select
                value={length}
                onChange={(event) => setLength(event.target.value)}
                className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
              >
                <option value="standard">Standard</option>
                <option value="detailed">Detailed</option>
              </select>
            </label>
          </div>
        </div>

        {selectedApplication ? (
          <div className="mt-5 rounded-md border border-ink/10 bg-mist p-4">
            <p className="text-sm font-semibold text-ink">{selectedApplication.job.company}</p>
            <p className="mt-1 text-sm text-ink/65">{selectedApplication.job.title}</p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Fit score</dt>
                <dd className="mt-1 font-semibold text-ink">{selectedApplication.job.fitScore ?? "N/A"}%</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Resume</dt>
                <dd className="mt-1 font-semibold text-ink">
                  {selectedApplication.resumeVersion ?? selectedApplication.resume?.label ?? "Not set"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Current letter</dt>
                <dd className="mt-1 font-semibold text-ink">{selectedApplication.coverLetterVersion ?? "Not set"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">Saved drafts</dt>
                <dd className="mt-1 font-semibold text-ink">{selectedApplication.coverLetters.length}</dd>
              </div>
            </dl>
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        ) : null}

        {savedMessage ? (
          <div className="mt-4 flex items-start gap-2 rounded-md bg-moss/10 p-3 text-sm font-semibold text-moss">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {savedMessage}
          </div>
        ) : null}

        <button
          type="button"
          onClick={generateDraft}
          disabled={isGenerating || applications.length === 0}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-coral disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          Generate cover letter
        </button>
      </section>

      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-moss">Editable output</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">Cover letter draft</h2>
          </div>
          <Sparkles className="h-5 w-5 text-coral" aria-hidden="true" />
        </div>

        {isGenerating ? (
          <div className="mt-6 space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-12 animate-pulse rounded-md bg-mist" />
            ))}
          </div>
        ) : draft ? (
          <div className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_0.4fr]">
              <label className="block">
                <span className="text-sm font-semibold text-ink">Title</span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-ink">Version</span>
                <input
                  value={version}
                  onChange={(event) => setVersion(event.target.value)}
                  className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-sm font-semibold text-ink">Letter content</span>
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={18}
                className="mt-2 w-full resize-y rounded-md border border-ink/15 bg-white px-3 py-3 text-sm leading-6 outline-none focus:border-moss"
              />
            </label>
            <button
              type="button"
              onClick={saveDraft}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-moss px-4 py-2 text-sm font-semibold text-white hover:bg-coral disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
              Save version
            </button>
          </div>
        ) : (
          <div className="mt-6 rounded-md border border-dashed border-ink/20 p-6 text-center">
            <PenLine className="mx-auto h-7 w-7 text-gold" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-ink">Generate a draft to edit</p>
            <p className="mt-1 text-sm leading-6 text-ink/60">
              The saved version will appear in the application tracker.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
