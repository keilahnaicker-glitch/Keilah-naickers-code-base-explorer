import { useEffect, useState } from "react";
import JSZip from "jszip";
import { Download } from "lucide-react";
import { CoachSessionView } from "./components/CoachSessionView.tsx";
import { DeliverablesView } from "./components/DeliverablesView.tsx";
import { ResumeModal } from "./components/ResumeModal.tsx";
import { ScenariosView } from "./components/ScenariosView.tsx";
import {
  DELIVERABLE_FILES,
  INITIAL_SCENARIOS,
  createInitialProgress,
} from "./data/coachDeliverables.ts";
import type {
  ChatMessage,
  EscalationDraft,
  ProgressBlock,
  TestScenario,
} from "./types/coach.ts";

type ActiveTab = "coach" | "deliverables" | "scenarios";

const STORAGE_KEY = "h9loop_explorer_coach_session_v1";

function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: "msg-init",
      role: "coach",
      content:
        "Welcome to the **H9loop Explorer Coach**. Tell me which AI tool you are using (`Claude Code`, `Codex`, `Antigravity`, or `AI Studio / Projects`) and your operating system (`Windows`, `macOS`, or `Linux`).\n\nReply with both your tool and operating system so I can give you your first command.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      record: {
        action: "ask_tool",
        rule_ids: ["G11"],
        item_id: null,
        check_status: null,
        hint_level: null,
        question_id: null,
        needs_learner_confirmation: false,
      },
      progressSnapshot: createInitialProgress(),
    },
  ];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("coach");
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  const [progress, setProgress] = useState<ProgressBlock>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.progress) return parsed.progress;
      }
    } catch {
      // Ignore corrupt local state
    }
    return createInitialProgress();
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.messages) && parsed.messages.length > 0) {
          return parsed.messages;
        }
      }
    } catch {
      // Ignore corrupt local state
    }
    return createInitialMessages();
  });

  const [escalations, setEscalations] = useState<EscalationDraft[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.escalations)) return parsed.escalations;
      }
    } catch {
      // Ignore
    }
    return [];
  });

  const [scenarios, setScenarios] = useState<TestScenario[]>(INITIAL_SCENARIOS);
  const [solvePending, setSolvePending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ progress, messages, escalations })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [progress, messages, escalations]);

  const handleSendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setErrorBanner(null);

    const clientSecretPattern =
      /(AIza[0-9A-Za-z\-_]{20,}|sk-[0-9A-Za-z\-_]{16,}|ghp_[0-9A-Za-z]{20,}|(?:GEMINI_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY)\s*=\s*[^\s\n]+)/gi;
    const hadClientSecret = clientSecretPattern.test(trimmed);
    const displaySafeText = hadClientSecret
      ? trimmed.replace(clientSecretPattern, "[REDACTED_SECRET]")
      : trimmed;

    const learnerMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: "learner",
      content: displaySafeText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      secretDetected: hadClientSecret,
    };

    const nextMessages = [...messages, learnerMsg];
    setMessages(nextMessages);

    const isSolveTrigger = trimmed.toLowerCase() === "solve";
    if (isSolveTrigger && !solvePending) {
      setSolvePending(true);
      const warnMsg: ChatMessage = {
        id: `msg-${Date.now()}-coach`,
        role: "coach",
        content:
          "Running `solve` marks Steps **E6 to E9** as assisted (`assisted_steps`) while still requiring all **14 questions (Q1 to Q14)** to pass.\n\n1. Type `solve` a second time to confirm and continue.\n2. Or continue with your current step.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        record: {
          action: "confirm_write",
          rule_ids: ["G4", "S7"],
          item_id: null,
          check_status: null,
          hint_level: null,
          question_id: null,
          needs_learner_confirmation: true,
        },
        progressSnapshot: progress,
      };
      setMessages([...nextMessages, warnMsg]);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/coach/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: displaySafeText,
          history: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          progress,
          solvePending: isSolveTrigger && solvePending,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Coach request failed.");
      }

      if (isSolveTrigger && solvePending) {
        setSolvePending(false);
      } else if (!isSolveTrigger && solvePending) {
        setSolvePending(false);
      }

      setProgress(data.progress);
      if (data.escalation) {
        setEscalations((prev) => [...prev, data.escalation]);
      }

      const coachMsg: ChatMessage = {
        id: `msg-${Date.now()}-coach`,
        role: "coach",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        record: data.record,
        progressSnapshot: data.progress,
        escalation: data.escalation ?? null,
      };
      setMessages((prev) => [...prev, coachMsg]);
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : "Unable to reach the coach service. Verify GEMINI_API_KEY in Settings > Secrets."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSession = () => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    setMessages(createInitialMessages());
    setEscalations([]);
    setSolvePending(false);
    setErrorBanner(null);
  };

  const handleResumeProgress = (restored: ProgressBlock) => {
    setProgress(restored);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}-resume`,
        role: "coach",
        content: `Restored your saved progress. Active step is now **${restored.current_step}**. Paste your latest command output or ask for the next action to continue.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        record: {
          action: "show_step",
          rule_ids: ["G1"],
          item_id: null,
          check_status: null,
          hint_level: null,
          question_id: null,
          needs_learner_confirmation: false,
        },
        progressSnapshot: restored,
      },
    ]);
    setActiveTab("coach");
  };

  const handleDownloadKit = async () => {
    const zip = new JSZip();
    for (const file of DELIVERABLE_FILES) {
      zip.file(file.path, file.content);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "h9loop-explorer-coach-kit.zip";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateScenario = (
    id: string,
    status: TestScenario["status"],
    notes?: string
  ) => {
    setScenarios((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status, notes } : s))
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: 3 exact zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single text element Brand Wordmark */}
          <a
            href="#coach"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab("coach");
            }}
            className="text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            H9loop Explorer Coach
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab("coach")}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "coach"
                  ? "border-blue-700 text-slate-950"
                  : "border-transparent hover:text-slate-950"
              }`}
            >
              Coach Session
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("deliverables")}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "deliverables"
                  ? "border-blue-700 text-slate-950"
                  : "border-transparent hover:text-slate-950"
              }`}
            >
              Deliverables
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("scenarios")}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "scenarios"
                  ? "border-blue-700 text-slate-950"
                  : "border-transparent hover:text-slate-950"
              }`}
            >
              Scenarios
            </button>
            <button
              type="button"
              onClick={() => setIsResumeOpen(true)}
              className="border-b-2 border-transparent py-1 transition-colors hover:text-slate-950 whitespace-nowrap shrink-0"
            >
              Resume
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadKit}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Kit</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {activeTab === "coach" && (
          <CoachSessionView
            messages={messages}
            progress={progress}
            escalations={escalations}
            isLoading={isLoading}
            errorBanner={errorBanner}
            onSendMessage={handleSendMessage}
            onResetSession={handleResetSession}
          />
        )}
        {activeTab === "deliverables" && (
          <DeliverablesView onDownloadZip={handleDownloadKit} />
        )}
        {activeTab === "scenarios" && (
          <ScenariosView
            scenarios={scenarios}
            onUpdateScenario={handleUpdateScenario}
          />
        )}
      </main>

      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        onResume={handleResumeProgress}
      />
    </div>
  );
}
