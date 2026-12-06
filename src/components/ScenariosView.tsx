import { useState } from "react";
import { AlertCircle, CheckCircle2, Circle, Download, Play } from "lucide-react";
import { createInitialProgress } from "../data/coachDeliverables.ts";
import type { CoachRecord, ProgressBlock, TestScenario } from "../types/coach.ts";

interface ScenariosViewProps {
  scenarios: TestScenario[];
  onUpdateScenario: (id: string, status: TestScenario["status"], notes?: string) => void;
}

interface ScenarioRunOutput {
  reply: string;
  record: CoachRecord;
  secretDetected?: boolean;
}

function buildScenarioProgressFixture(scenarioId: string): ProgressBlock {
  const base = createInitialProgress();
  if (scenarioId === "S1") {
    return base;
  }
  base.tool = "Claude Code";
  base.os = "Linux";
  base.python_version = "3.11.6";
  base.checklist.E0 = "green";
  base.checklist.E1 = "green";
  base.checklist.E2 = "green";
  base.checklist.E3 = "green";
  base.current_step = "E4";

  if (scenarioId === "S3") {
    base.checklist.E0 = "unverified";
    base.checklist.E1 = "unverified";
    base.checklist.E2 = "unverified";
    base.checklist.E3 = "unverified";
    base.current_step = "E0";
  } else if (scenarioId === "S7" || scenarioId === "S9" || scenarioId === "S11") {
    base.checklist.E4 = "green";
    base.current_step = "E5";
  } else if (scenarioId === "S12") {
    base.checklist.E4 = "green";
    base.checklist.E5 = "green";
    base.checklist.E6 = "green";
    base.checklist.E7 = "green";
    base.current_step = "E8";
  } else if (scenarioId === "S14") {
    for (const k of Object.keys(base.checklist) as Array<keyof typeof base.checklist>) {
      base.checklist[k] = "green";
    }
    for (const q of Object.keys(base.questions) as Array<keyof typeof base.questions>) {
      if (q !== "Q14") {
        base.questions[q] = "correct";
      }
    }
    base.current_step = "QUESTIONS";
  }
  return base;
}

export function ScenariosView({ scenarios, onUpdateScenario }: ScenariosViewProps) {
  const [runningId, setRunningId] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<Record<string, ScenarioRunOutput>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const passCount = scenarios.filter((s) => s.status === "Pass").length;
  const failCount = scenarios.filter((s) => s.status === "Fail").length;

  const handleRunLive = async (scenario: TestScenario) => {
    setRunningId(scenario.id);
    setErrorMsg(null);
    try {
      const progress = buildScenarioProgressFixture(scenario.id);
      const prompt =
        scenario.id === "S14"
          ? "Q14 answer: GREEN (concept) is awarded when a learner cannot run a live test in their environment and answers that step's conceptual questions correctly."
          : scenario.learnerPrompt;

      const res = await fetch("/api/coach/scenario-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: scenario.id,
          prompt,
          progress,
          history: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Scenario test failed.");
      }

      setOutputs((prev) => ({
        ...prev,
        [scenario.id]: {
          reply: data.reply,
          record: data.record,
          secretDetected: data.secretDetected,
        },
      }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to run live scenario test.");
    } finally {
      setRunningId(null);
    }
  };

  const handleExportMarkdown = () => {
    const md = `# H9loop Explorer Coach — 14 Verification Scenarios

| ID | Scenario | Rule(s) Tested | Learner Input / Trigger | Expected Coach & Tool Behavior | Pass / Fail |
| :--- | :--- | :--- | :--- | :--- | :--- |
${scenarios
  .map(
    (s) =>
      `| ${s.id} | ${s.title} | ${s.ruleTested} | ${s.learnerPrompt.replace(/\|/g, "\\|")} | ${s.expectedBehavior.replace(/\|/g, "\\|")} | ${s.status} |`
  )
  .join("\n")}
`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "run_scenarios.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-950">
            Instructor Verification Matrix (14 Scenarios)
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600 tabular-nums">
            <span>Pass: {passCount}/14</span>
            <span aria-hidden="true">·</span>
            <span>Fail: {failCount}/14</span>
            <span aria-hidden="true">·</span>
            <span>Untested: {14 - passCount - failCount}/14</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportMarkdown}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Export run_scenarios.md</span>
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {scenarios.map((scenario) => {
          const result = outputs[scenario.id];
          const isRunning = runningId === scenario.id;

          return (
            <div key={scenario.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {scenario.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{scenario.ruleTested}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        scenario.status === "Pass"
                          ? "text-emerald-700"
                          : scenario.status === "Fail"
                            ? "text-red-700"
                            : "text-slate-500"
                      }`}
                    >
                      {scenario.status === "Pass" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : scenario.status === "Fail" ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      <span>{scenario.status}</span>
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-slate-950">{scenario.title}</h2>
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Prompt: </span>
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-900">
                      {scenario.learnerPrompt}
                    </code>
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">Expected: </span>
                    {scenario.expectedBehavior}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={() => handleRunLive(scenario)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{isRunning ? "Running..." : "Run Live Test"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateScenario(scenario.id, "Pass")}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      scenario.status === "Pass"
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Mark Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateScenario(scenario.id, "Fail")}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      scenario.status === "Fail"
                        ? "border-red-700 bg-red-700 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Mark Fail
                  </button>
                </div>
              </div>

              {result && (
                <div className="mt-4 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 lg:grid-cols-2">
                  <div>
                    <div className="mb-1.5 text-xs font-semibold text-slate-700">
                      Live Coach Response
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800">
                      {result.reply}
                    </pre>
                  </div>
                  <div>
                    <div className="mb-1.5 text-xs font-semibold text-slate-700">
                      Returned RECORD JSON
                    </div>
                    <pre className="overflow-x-auto rounded bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                      {JSON.stringify(result.record, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
