import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Copy,
  Lock,
  RotateCcw,
  Send,
} from "lucide-react";
import { CHECKLIST_ITEMS, QUESTION_BANK } from "../data/coachDeliverables.ts";
import type {
  ChatMessage,
  CheckStatus,
  ChecklistId,
  EscalationDraft,
  LearnerOS,
  LearnerTool,
  ProgressBlock,
} from "../types/coach.ts";
import { MarkdownMessage } from "./MarkdownMessage.tsx";

interface CoachSessionViewProps {
  messages: ChatMessage[];
  progress: ProgressBlock;
  escalations: EscalationDraft[];
  isLoading: boolean;
  errorBanner: string | null;
  onSendMessage: (text: string) => Promise<void>;
  onResetSession: () => void;
}

const TOOLS: LearnerTool[] = ["Claude Code", "Codex", "Antigravity", "AI Studio / Projects"];
const OS_LIST: LearnerOS[] = ["Windows", "macOS", "Linux"];

const CLIENT_SECRET_PATTERN =
  /(AIza[0-9A-Za-z\-_]{20,}|sk-[0-9A-Za-z\-_]{16,}|ghp_[0-9A-Za-z]{20,}|(?:GEMINI_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY)\s*=\s*[^\s\n]+)/i;

function formatChecklistLines(progress: ProgressBlock): string {
  return CHECKLIST_ITEMS.map((item) => `${item.id}: ${progress.checklist[item.id]}`).join("\n");
}

function StatusGlyph({ status }: { status: CheckStatus }) {
  if (status === "green") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>PASS</span>
      </span>
    );
  }
  if (status === "green_concept") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>CONCEPT</span>
      </span>
    );
  }
  if (status === "red") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>RED</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
      <Circle className="h-3.5 w-3.5 shrink-0" />
      <span>PENDING</span>
    </span>
  );
}

export function CoachSessionView({
  messages,
  progress,
  escalations,
  isLoading,
  errorBanner,
  onSendMessage,
  onResetSession,
}: CoachSessionViewProps) {
  const [draft, setDraft] = useState("");
  const [selectedTool, setSelectedTool] = useState<LearnerTool | null>(progress.tool);
  const [selectedOS, setSelectedOS] = useState<LearnerOS | null>(progress.os);
  const [deckTab, setDeckTab] = useState<"checklist" | "questions" | "progress">("checklist");
  const [expandedRecords, setExpandedRecords] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isLoading]);

  useEffect(() => {
    setSelectedTool(progress.tool);
    setSelectedOS(progress.os);
  }, [progress.tool, progress.os]);

  const hasSecretWarning = CLIENT_SECRET_PATTERN.test(draft);

  const greenCount = CHECKLIST_ITEMS.filter(
    (item) =>
      progress.checklist[item.id] === "green" || progress.checklist[item.id] === "green_concept"
  ).length;
  const correctQuestionsCount = QUESTION_BANK.filter(
    (q) => progress.questions[q.id] === "correct"
  ).length;

  const currentStepIndex = CHECKLIST_ITEMS.findIndex((i) => i.id === progress.current_step);
  const questionsUnlocked =
    progress.current_step === "QUESTIONS" || progress.current_step === "COMPLETE";

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) return;
    setDraft("");
    await onSendMessage(trimmed);
  };

  const handleQuickSetupSend = async () => {
    if (!selectedTool || !selectedOS || isLoading) return;
    await onSendMessage(`I am using ${selectedTool} on ${selectedOS}.`);
  };

  const toggleRecord = (msgId: string) => {
    setExpandedRecords((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_430px]">
      {/* Left Interactive Stage */}
      <section className="flex min-h-[calc(100vh-8.5rem)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Stage Context Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">Paste-Back Mode</span>
            <span aria-hidden="true">·</span>
            <span>{progress.tool ?? "Tool not set"}</span>
            <span aria-hidden="true">·</span>
            <span>{progress.os ?? "OS not set"}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-medium text-blue-700 tabular-nums">
              Active: {progress.current_step}
            </span>
          </div>
          <button
            type="button"
            onClick={onResetSession}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Session</span>
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {messages.map((msg) => {
            const isCoach = msg.role === "coach";
            const isRecordOpen = Boolean(expandedRecords[msg.id]);

            return (
              <div
                key={msg.id}
                className={isCoach ? "space-y-2.5" : "flex flex-col items-end space-y-1.5"}
              >
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {isCoach ? "H9loop Explorer Coach" : "You"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{msg.timestamp}</span>
                </div>

                {msg.secretDetected && (
                  <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>
                      Secret detected and redacted before processing. Revoke this key and create a
                      new one, and verify <code>.env</code> is listed in <code>.gitignore</code>.
                    </span>
                  </div>
                )}

                <div
                  className={
                    isCoach
                      ? "max-w-3xl rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5"
                      : "max-w-2xl rounded-xl bg-slate-900 px-4 py-3 text-sm text-white"
                  }
                >
                  {isCoach ? (
                    <MarkdownMessage content={msg.content} />
                  ) : (
                    <pre className="whitespace-pre-wrap font-sans text-[14px] leading-relaxed">
                      {msg.content}
                    </pre>
                  )}
                </div>

                {isCoach && msg.escalation && (
                  <div className="max-w-3xl rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">
                        Instructor Escalation Draft · {msg.escalation.case_id}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            `esc-${msg.id}`,
                            JSON.stringify(msg.escalation, null, 2)
                          )
                        }
                        className="inline-flex items-center gap-1 font-medium text-amber-900 underline-offset-2 hover:underline"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedId === `esc-${msg.id}` ? "Copied" : "Copy Draft"}</span>
                      </button>
                    </div>
                    <p className="mt-1.5 text-amber-900">
                      Reason: <span className="font-mono">{msg.escalation.reason_code}</span> · Step:{" "}
                      <span className="font-mono">{msg.escalation.step_id}</span>
                    </p>
                    <p className="mt-1">{msg.escalation.summary}</p>
                  </div>
                )}

                {isCoach && (msg.record || msg.progressSnapshot) && (
                  <div className="max-w-3xl">
                    <button
                      type="button"
                      onClick={() => toggleRecord(msg.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
                    >
                      {isRecordOpen ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                      <span>
                        Checklist & RECORD
                        {msg.record ? ` · ${msg.record.action}` : ""}
                      </span>
                    </button>

                    {isRecordOpen && (
                      <div className="mt-2 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-3.5 md:grid-cols-2">
                        {msg.progressSnapshot && (
                          <div>
                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-700">
                                Checklist Snapshot
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    `chk-${msg.id}`,
                                    formatChecklistLines(msg.progressSnapshot!)
                                  )
                                }
                                className="text-xs font-medium text-blue-700 hover:underline"
                              >
                                {copiedId === `chk-${msg.id}` ? "Copied" : "Copy"}
                              </button>
                            </div>
                            <pre className="overflow-x-auto rounded bg-slate-50 p-2.5 font-mono text-[11px] leading-relaxed text-slate-800">
                              {formatChecklistLines(msg.progressSnapshot)}
                            </pre>
                          </div>
                        )}
                        {msg.record && (
                          <div>
                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-700">RECORD</span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(`rec-${msg.id}`, JSON.stringify(msg.record, null, 2))
                                }
                                className="text-xs font-medium text-blue-700 hover:underline"
                              >
                                {copiedId === `rec-${msg.id}` ? "Copied" : "Copy"}
                              </button>
                            </div>
                            <pre className="overflow-x-auto rounded bg-slate-950 p-2.5 font-mono text-[11px] leading-relaxed text-slate-100">
                              {JSON.stringify(msg.record, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="max-w-3xl rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Checking your pasted evidence and preparing the next verified step...
            </div>
          )}

          {errorBanner && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{errorBanner}</span>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Tool & OS Quick Selector on Turn 1 */}
        {(!progress.tool || !progress.os) && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-medium text-slate-600">Tool:</span>
                  {TOOLS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedTool(t)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        selectedTool === t
                          ? "border-blue-700 bg-blue-700 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-medium text-slate-600">OS:</span>
                  {OS_LIST.map((osItem) => (
                    <button
                      key={osItem}
                      type="button"
                      onClick={() => setSelectedOS(osItem)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        selectedOS === osItem
                          ? "border-blue-700 bg-blue-700 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      {osItem}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                disabled={!selectedTool || !selectedOS || isLoading}
                onClick={handleQuickSetupSend}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                Confirm Tool & OS
              </button>
            </div>
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-4">
          {hasSecretWarning && (
            <div className="mb-2.5 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                It looks like an API key or secret is in your paste. It will be redacted
                automatically before sending (Rule G7).
              </span>
            </div>
          )}

          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {[
              { label: "Hint", cmd: "Hint please" },
              { label: "Show me the answer", cmd: "show me the answer" },
              { label: "What is next", cmd: "What is next?" },
              { label: "Show checklist", cmd: "show checklist" },
              { label: "Pause", cmd: "pause" },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={isLoading}
                onClick={() => onSendMessage(item.cmd)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-2.5">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              rows={3}
              placeholder="Paste terminal output from explorer_check.py, file contents, or your answer..."
              className="w-full resize-none rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isLoading}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </div>
        </form>
      </section>

      {/* Right Control & Evidence Deck */}
      <aside className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Segmented Deck Navigation */}
        <div className="border-b border-slate-200 p-3">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setDeckTab("checklist")}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                deckTab === "checklist"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Checklist ({greenCount}/11)
            </button>
            <button
              type="button"
              onClick={() => setDeckTab("questions")}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                deckTab === "questions"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Questions ({correctQuestionsCount}/14)
            </button>
            <button
              type="button"
              onClick={() => setDeckTab("progress")}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                deckTab === "progress"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Progress Block
            </button>
          </div>
        </div>

        {/* Deck Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {deckTab === "checklist" && (
            <div className="divide-y divide-slate-100">
              {CHECKLIST_ITEMS.map((item, idx) => {
                const status = progress.checklist[item.id];
                const isActive = progress.current_step === item.id;
                const isCompleted = status === "green" || status === "green_concept";
                const isUnlocked =
                  isCompleted ||
                  isActive ||
                  questionsUnlocked ||
                  (currentStepIndex !== -1 && idx <= currentStepIndex);

                return (
                  <div
                    key={item.id}
                    className={`py-3 first:pt-0 last:pb-0 ${
                      isActive ? "bg-blue-50/40 -mx-4 px-4" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-800 tabular-nums">
                            {item.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.phase}</span>
                        </div>
                        <p className="mt-0.5 text-sm font-medium text-slate-900">{item.title}</p>
                      </div>
                      <StatusGlyph status={status} />
                    </div>

                    {isUnlocked ? (
                      <div className="mt-2 space-y-1.5">
                        <p className="text-xs leading-relaxed text-slate-600">
                          {item.evidenceSummary}
                        </p>
                        <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                          <code className="truncate font-mono text-[11px] text-slate-800">
                            {item.checkerCommand}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopy(`cmd-${item.id}`, item.checkerCommand)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline shrink-0"
                          >
                            {copiedId === `cmd-${item.id}` ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                        <Lock className="h-3 w-3 shrink-0" />
                        <span>Unlocks after previous step passes (G1)</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {deckTab === "questions" && (
            <div className="space-y-3">
              {!questionsUnlocked && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                  Question bank Q1 to Q14 unlocks automatically once E10 is verified green.
                </div>
              )}
              <div className="divide-y divide-slate-100">
                {QUESTION_BANK.map((q) => {
                  const status = progress.questions[q.id];
                  const wrongCount = progress.wrong_answers[q.id] || 0;
                  return (
                    <div key={q.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-800 tabular-nums">
                          {q.id} · {q.reference}
                        </span>
                        <span
                          className={`text-xs font-semibold tabular-nums ${
                            status === "correct"
                              ? "text-emerald-700"
                              : status === "wrong"
                                ? "text-red-700"
                                : "text-slate-500"
                          }`}
                        >
                          {status === "correct"
                            ? "CORRECT"
                            : status === "wrong"
                              ? `RETRY (${wrongCount})`
                              : "PENDING"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {questionsUnlocked
                          ? q.question
                          : "Question prompt hidden until E10 is complete."}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {deckTab === "progress" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  Exact Progress Block (Section 5)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy("full-progress", JSON.stringify(progress, null, 2))}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copiedId === "full-progress" ? "Copied" : "Copy JSON"}</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                {JSON.stringify(progress, null, 2)}
              </pre>

              {progress.assisted_steps.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <span className="font-semibold">Assisted Steps: </span>
                  <span className="font-mono">{progress.assisted_steps.join(", ")}</span>
                </div>
              )}

              {escalations.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-800">
                    Escalation Drafts ({escalations.length})
                  </h3>
                  {escalations.map((esc) => (
                    <div
                      key={esc.case_id}
                      className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900"
                    >
                      <div className="font-mono font-semibold">{esc.case_id}</div>
                      <div className="mt-1">
                        {esc.reason_code} · Step {esc.step_id}
                      </div>
                      <div className="mt-1 text-red-800">{esc.summary}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
