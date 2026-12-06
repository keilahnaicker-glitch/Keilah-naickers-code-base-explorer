import { useState } from "react";
import { X } from "lucide-react";
import { CHECKLIST_ITEMS, QUESTION_BANK, createInitialProgress } from "../data/coachDeliverables.ts";
import type { CheckStatus, ChecklistId, ProgressBlock, QuestionId } from "../types/coach.ts";

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResume: (progress: ProgressBlock) => void;
}

export function ResumeModal({ isOpen, onClose, onResume }: ResumeModalProps) {
  const [rawInput, setRawInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApply = () => {
    setError(null);
    const trimmed = rawInput.trim();
    if (!trimmed) {
      setError("Paste a Progress JSON block or checklist summary first.");
      return;
    }

    // Try JSON parse first
    try {
      const parsed = JSON.parse(trimmed) as Partial<ProgressBlock>;
      if (parsed && parsed.checklist && parsed.current_step) {
        const base = createInitialProgress();
        const merged: ProgressBlock = {
          ...base,
          ...parsed,
          checklist: { ...base.checklist, ...parsed.checklist },
          questions: { ...base.questions, ...(parsed.questions || {}) },
          wrong_answers: { ...base.wrong_answers, ...(parsed.wrong_answers || {}) },
          assisted_steps: Array.isArray(parsed.assisted_steps) ? parsed.assisted_steps : [],
        };
        onResume(merged);
        setRawInput("");
        onClose();
        return;
      }
    } catch {
      // Fallback: parse one-line-per-item checklist format (e.g., "E0: green")
    }

    const base = createInitialProgress();
    let matchedAny = false;
    const lines = trimmed.split("\n");
    for (const line of lines) {
      const m = line.match(/\b(E(?:10|[0-9]))\s*:\s*(unverified|green_concept|green|red)\b/i);
      if (m) {
        const id = m[1].toUpperCase() as ChecklistId;
        const st = m[2].toLowerCase() as CheckStatus;
        base.checklist[id] = st;
        matchedAny = true;
      }
      const qm = line.match(/\b(Q(?:1[0-4]|[1-9]))\s*:\s*(pending|correct|wrong)\b/i);
      if (qm) {
        const qid = qm[1].toUpperCase() as QuestionId;
        base.questions[qid] = qm[2].toLowerCase() as "pending" | "correct" | "wrong";
        matchedAny = true;
      }
    }

    if (!matchedAny) {
      setError(
        "Could not recognize a Progress JSON block or checklist lines (for example: E0: green)."
      );
      return;
    }

    const nextUnfinished = CHECKLIST_ITEMS.find(
      (item) =>
        base.checklist[item.id] !== "green" && base.checklist[item.id] !== "green_concept"
    );
    if (nextUnfinished) {
      base.current_step = nextUnfinished.id;
    } else {
      const pendingQ = QUESTION_BANK.find((q) => base.questions[q.id] !== "correct");
      base.current_step = pendingQ ? "QUESTIONS" : "COMPLETE";
    }

    onResume(base);
    setRawInput("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 id="resume-modal-title" className="text-base font-semibold text-slate-950">
            Resume From Saved Progress Block
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume dialog"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          <p className="text-sm text-slate-600">
            Paste the Progress JSON block or the one-line-per-item checklist from a previous chat
            session to restore your state.
          </p>
          <textarea
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            rows={8}
            placeholder={'{\n  "tool": "Claude Code",\n  "os": "Linux",\n  "current_step": "E3",\n  ...\n}\n\nor:\nE0: green\nE1: green\nE2: green'}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          {error && <p className="text-xs font-medium text-red-700">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
          >
            Restore Progress
          </button>
        </div>
      </div>
    </div>
  );
}
