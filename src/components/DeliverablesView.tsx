import { useState } from "react";
import { Check, Copy, Download, FileCode2, FileText } from "lucide-react";
import { DELIVERABLE_FILES } from "../data/coachDeliverables.ts";
import type { DeliverableFile } from "../types/coach.ts";

interface DeliverablesViewProps {
  onDownloadZip: () => Promise<void>;
}

export function DeliverablesView({ onDownloadZip }: DeliverablesViewProps) {
  const [category, setCategory] = useState<"all" | DeliverableFile["category"]>("all");
  const [selectedPath, setSelectedPath] = useState<string>(DELIVERABLE_FILES[0].path);
  const [copied, setCopied] = useState(false);

  const filtered =
    category === "all"
      ? DELIVERABLE_FILES
      : DELIVERABLE_FILES.filter((f) => f.category === category);

  const activeFile =
    DELIVERABLE_FILES.find((f) => f.path === selectedPath) ?? DELIVERABLE_FILES[0];

  const handleCopyFile = async () => {
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFile.path.split("/").pop() || "file.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-950">
            Section 13 Deliverables & Coach Kit
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete coach files ready for Target A (local tools via{" "}
            <code className="font-mono text-xs">coach_tools.py</code>) and Target B (system
            instructions for Google AI Studio, ChatGPT, or Claude Projects).
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Download Complete Kit (.zip)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Left File Directory */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-3">
            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {[
                { id: "all", label: "All (12)" },
                { id: "core", label: "Core" },
                { id: "skill", label: "Skills (7)" },
                { id: "tooling", label: "Tooling" },
                { id: "qa", label: "Q&A" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id as typeof category)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    category === tab.id
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filtered.map((file) => {
              const isSelected = file.path === activeFile.path;
              const isPython = file.path.endsWith(".py") || file.path.endsWith(".json");
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                    isSelected ? "bg-blue-50/60" : "hover:bg-slate-50"
                  }`}
                >
                  {isPython ? (
                    <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                  ) : (
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-xs font-semibold text-slate-900">
                      {file.path}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-slate-500">{file.title}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right File Viewer */}
        <div className="flex min-h-[600px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
            <div>
              <div className="font-mono text-sm font-semibold text-slate-950">
                {activeFile.path}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">{activeFile.summary}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyFile}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Content</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download File</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-slate-950 p-5">
            <pre className="font-mono text-xs leading-relaxed text-slate-100 whitespace-pre-wrap">
              {activeFile.content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
