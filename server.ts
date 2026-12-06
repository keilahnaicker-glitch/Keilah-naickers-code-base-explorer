import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import {
  CHECKLIST_ITEMS,
  DELIVERABLE_FILES,
  QUESTION_BANK,
  getSkillForStep,
} from "./src/data/coachDeliverables.ts";
import type {
  ChecklistId,
  CoachRecord,
  EscalationDraft,
  ProgressBlock,
  QuestionId,
} from "./src/types/coach.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const SECRET_REGEXES = [
  /AIza[0-9A-Za-z\-_]{20,}/g,
  /sk-[0-9A-Za-z\-_]{16,}/g,
  /ghp_[0-9A-Za-z]{20,}/g,
  /(GEMINI_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY|API_KEY|SECRET_KEY)\s*=\s*["']?[^\s"'\n]+["']?/gi,
];

function redactLearnerInput(raw: string): { sanitized: string; secretFound: boolean } {
  let sanitized = raw;
  let secretFound = false;
  for (const regex of SECRET_REGEXES) {
    regex.lastIndex = 0;
    if (regex.test(sanitized)) {
      secretFound = true;
      regex.lastIndex = 0;
      sanitized = sanitized.replace(regex, (match) => {
        if (match.includes("=")) {
          const [keyPart] = match.split("=");
          return `${keyPart.trim()}=[REDACTED_SECRET]`;
        }
        return "[REDACTED_SECRET]";
      });
    }
  }
  return { sanitized, secretFound };
}

function buildSystemInstruction(progress: ProgressBlock): string {
  const masterCoach =
    DELIVERABLE_FILES.find((f) => f.path === "coach/COACH.md")?.content ?? "";
  const activeSkill = getSkillForStep(progress.current_step);
  const roadmapList = CHECKLIST_ITEMS.map((item) => `${item.id}: ${item.title}`).join("\n");

  const nextQuestion =
    progress.current_step === "QUESTIONS"
      ? QUESTION_BANK.find((q) => progress.questions[q.id] !== "correct")
      : null;

  return `${masterCoach}

---
ACTIVE MODE: Target B (Paste-Back Mode in Google AI Studio / Web Coach).
The coach CANNOT read the learner's disk directly. To check a file or run a check, give the exact command from EXPLORER_README.md in its own code block and ask the learner to paste the result back.

CURRENT ACTIVE SKILL FILE (ONLY THIS STEP IS LOADED — DO NOT LEAK LATER STEPS):
${activeSkill}

ROADMAP NAMES ONLY (use ONLY if learner asks "what is next" — no instructions for future steps):
${roadmapList}

${
  nextQuestion
    ? `CURRENT QUESTION TO ASK/GRADE (${nextQuestion.id}):
Question: ${nextQuestion.question}
Expected Answer: ${nextQuestion.expectedAnswer}
H1 Hint: ${nextQuestion.h1Hint}
Current wrong count for ${nextQuestion.id}: ${progress.wrong_answers[nextQuestion.id]}`
    : ""
}

CRITICAL TURN RULES FOR THIS RESPONSE:
1. If progress.tool is null or progress.os is null: unless the learner already named BOTH their AI tool (Claude Code, Codex, Antigravity, or AI Studio / Projects) and operating system (Windows, macOS, or Linux) in their message, ask ONLY for the missing tool and/or OS in one short message (action: "ask_tool" or "ask_os") and nothing else.
2. Keep "reply" in plain English, <= 150 words excluding fenced code blocks, max 5 numbered actions, each command in its own fenced code block, strictly for the learner's OS, ending with ONE clear next action and what to paste back.
3. Never mark any checklist item "green" without real pasted PASS output or verified answers in this conversation. "I did it" is NOT evidence (G2).
4. If learner asks for a roadmap ("what is next"), list ONLY the 11 checklist names (G1) with no instructions.
5. If learner uses an unverified command/flag not in EXPLORER_README.md or Section 9 Tool Map, say: "I am not sure this exists in your version. Check the tool's current documentation." (G12).
6. If learner asks to edit storefront/ or any protected path, refuse (G8) and offer to log it as a Step 8 finding (G13).
7. If learner pastes a secret/key ([REDACTED_SECRET] appears), instruct them ONCE to revoke the key and create a new one, remind them .env must be in .gitignore, never repeat any secret, and continue (G7).
8. When E10 becomes green or green_concept, set current_step to "QUESTIONS" and immediately ask Q1 (action: "ask_question").
9. Only set action to "complete" and current_step to "COMPLETE" when E0..E10 are all "green" or "green_concept" AND Q1..Q14 are all "correct".
10. Keep updated_progress accurate and complete.`;
}

const CHECKLIST_KEYS: ChecklistId[] = [
  "E0",
  "E1",
  "E2",
  "E3",
  "E4",
  "E5",
  "E6",
  "E7",
  "E8",
  "E9",
  "E10",
];

const QUESTION_KEYS: QuestionId[] = [
  "Q1",
  "Q2",
  "Q3",
  "Q4",
  "Q5",
  "Q6",
  "Q7",
  "Q8",
  "Q9",
  "Q10",
  "Q11",
  "Q12",
  "Q13",
  "Q14",
];

function buildResponseSchema() {
  const checklistProps: Record<string, { type: Type; enum: string[] }> = {};
  for (const id of CHECKLIST_KEYS) {
    checklistProps[id] = {
      type: Type.STRING,
      enum: ["unverified", "green", "green_concept", "red"],
    };
  }
  const questionProps: Record<string, { type: Type; enum: string[] }> = {};
  const wrongProps: Record<string, { type: Type }> = {};
  for (const id of QUESTION_KEYS) {
    questionProps[id] = {
      type: Type.STRING,
      enum: ["pending", "correct", "wrong"],
    };
    wrongProps[id] = { type: Type.INTEGER };
  }

  return {
    type: Type.OBJECT,
    properties: {
      reply: {
        type: Type.STRING,
        description:
          "Plain-English coaching message following G1-G13 (<=150 words outside code blocks, <=5 numbered actions, ends with ONE next action and what to paste back).",
      },
      record: {
        type: Type.OBJECT,
        properties: {
          action: {
            type: Type.STRING,
            enum: [
              "ask_tool",
              "ask_os",
              "show_step",
              "verify",
              "give_hint",
              "diagnose",
              "code_question",
              "ask_question",
              "grade_answer",
              "confirm_write",
              "write_file",
              "escalate",
              "complete",
            ],
          },
          rule_ids: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          item_id: {
            type: Type.INTEGER,
            nullable: true,
          },
          check_status: {
            type: Type.STRING,
            enum: ["green", "green_concept", "red", "unverified"],
            nullable: true,
          },
          hint_level: {
            type: Type.INTEGER,
            nullable: true,
          },
          question_id: {
            type: Type.STRING,
            nullable: true,
          },
          needs_learner_confirmation: {
            type: Type.BOOLEAN,
          },
        },
        required: ["action", "rule_ids", "needs_learner_confirmation"],
      },
      updated_progress: {
        type: Type.OBJECT,
        properties: {
          tool: {
            type: Type.STRING,
            nullable: true,
          },
          os: {
            type: Type.STRING,
            nullable: true,
          },
          python_version: {
            type: Type.STRING,
            nullable: true,
          },
          current_step: {
            type: Type.STRING,
          },
          checklist: {
            type: Type.OBJECT,
            properties: checklistProps,
            required: CHECKLIST_KEYS,
          },
          hint_level: {
            type: Type.INTEGER,
          },
          questions: {
            type: Type.OBJECT,
            properties: questionProps,
            required: QUESTION_KEYS,
          },
          wrong_answers: {
            type: Type.OBJECT,
            properties: wrongProps,
            required: QUESTION_KEYS,
          },
          assisted_steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          "current_step",
          "checklist",
          "hint_level",
          "questions",
          "wrong_answers",
          "assisted_steps",
        ],
      },
      escalation: {
        type: Type.OBJECT,
        nullable: true,
        properties: {
          reason_code: { type: Type.STRING },
          step_id: { type: Type.STRING },
          summary: { type: Type.STRING },
        },
      },
    },
    required: ["reply", "record", "updated_progress"],
  };
}

function sanitizeUpdatedProgress(
  prev: ProgressBlock,
  next: Partial<ProgressBlock> | undefined,
  action: string
): ProgressBlock {
  const mergedChecklist = { ...prev.checklist };
  if (next?.checklist) {
    for (const id of CHECKLIST_KEYS) {
      const val = next.checklist[id];
      if (val === "unverified" || val === "green" || val === "green_concept" || val === "red") {
        mergedChecklist[id] = val;
      }
    }
  }

  const mergedQuestions = { ...prev.questions };
  if (next?.questions) {
    for (const id of QUESTION_KEYS) {
      const val = next.questions[id];
      if (val === "pending" || val === "correct" || val === "wrong") {
        mergedQuestions[id] = val;
      }
    }
  }

  const mergedWrong = { ...prev.wrong_answers };
  if (next?.wrong_answers) {
    for (const id of QUESTION_KEYS) {
      const num = Number(next.wrong_answers[id]);
      if (!Number.isNaN(num) && num >= 0) {
        mergedWrong[id] = num;
      }
    }
  }

  // Enforce Section 8: action "complete" only allowed if all E0..E10 green/green_concept AND all Q1..Q14 correct
  const allChecksGreen = CHECKLIST_KEYS.every(
    (k) => mergedChecklist[k] === "green" || mergedChecklist[k] === "green_concept"
  );
  const allQuestionsCorrect = QUESTION_KEYS.every((k) => mergedQuestions[k] === "correct");

  let currentStep = (next?.current_step ?? prev.current_step) as ProgressBlock["current_step"];
  if (!allChecksGreen && (currentStep === "QUESTIONS" || currentStep === "COMPLETE")) {
    const firstPending = CHECKLIST_KEYS.find(
      (k) => mergedChecklist[k] !== "green" && mergedChecklist[k] !== "green_concept"
    );
    currentStep = firstPending ?? "E0";
  } else if (allChecksGreen && !allQuestionsCorrect && currentStep !== "QUESTIONS") {
    currentStep = "QUESTIONS";
  } else if (allChecksGreen && allQuestionsCorrect && action === "complete") {
    currentStep = "COMPLETE";
  }

  const hintRaw = Number(next?.hint_level ?? prev.hint_level);
  const hint_level = (hintRaw >= 0 && hintRaw <= 3 ? hintRaw : 0) as 0 | 1 | 2 | 3;

  return {
    tool: (next?.tool as ProgressBlock["tool"]) ?? prev.tool,
    os: (next?.os as ProgressBlock["os"]) ?? prev.os,
    python_version: next?.python_version ?? prev.python_version,
    current_step: currentStep,
    checklist: mergedChecklist,
    hint_level,
    questions: mergedQuestions,
    wrong_answers: mergedWrong,
    assisted_steps: Array.isArray(next?.assisted_steps)
      ? (next.assisted_steps as ChecklistId[])
      : prev.assisted_steps,
  };
}

interface TurnRequest {
  message: string;
  history: Array<{ role: "coach" | "learner"; content: string }>;
  progress: ProgressBlock;
  solvePending?: boolean;
}

async function runCoachTurn(reqBody: TurnRequest) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured in server secrets.");
  }

  const { sanitized, secretFound } = redactLearnerInput(reqBody.message || "");
  const progress = reqBody.progress;

  const recentHistory = (reqBody.history || [])
    .slice(-12)
    .map((m) => `${m.role === "coach" ? "COACH" : "LEARNER"}: ${m.content}`)
    .join("\n\n");

  const prompt = `CURRENT PROGRESS BLOCK (WORD FOR WORD):
${JSON.stringify(progress)}

RECENT CONVERSATION:
${recentHistory || "(Start of session)"}

LEARNER MESSAGE:
${sanitized}

${secretFound ? "ALERT (G7): A secret/API key pattern was detected and redacted in the learner message. Warn the learner once to revoke the key and create a new one, never repeat it, and continue." : ""}
${reqBody.solvePending ? "NOTE (Section 7): The learner previously typed 'solve' once and was warned. If this message confirms 'solve' a second time, mark E6, E7, E8, and E9 as assisted_steps and green_concept, and continue with E10 or Q1-Q14." : ""}

Respond with valid JSON matching the schema.`;

  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: prompt,
    config: {
      systemInstruction: buildSystemInstruction(progress),
      responseMimeType: "application/json",
      responseSchema: buildResponseSchema(),
    },
  });

  const rawText = (response.text ?? "{}").trim();
  const parsed = JSON.parse(rawText) as {
    reply: string;
    record: CoachRecord;
    updated_progress: ProgressBlock;
    escalation?: { reason_code: string; step_id: string; summary: string } | null;
  };

  // Enforce Section 8 completion gate
  const safeProgress = sanitizeUpdatedProgress(
    progress,
    parsed.updated_progress,
    parsed.record?.action
  );

  const safeRecord: CoachRecord = {
    action: parsed.record?.action ?? "show_step",
    rule_ids: Array.isArray(parsed.record?.rule_ids) ? parsed.record.rule_ids : ["G1"],
    item_id: parsed.record?.item_id ?? null,
    check_status: parsed.record?.check_status ?? null,
    hint_level:
      parsed.record?.hint_level === 1 ||
      parsed.record?.hint_level === 2 ||
      parsed.record?.hint_level === 3
        ? parsed.record.hint_level
        : null,
    question_id: (parsed.record?.question_id as QuestionId | null) ?? null,
    needs_learner_confirmation: Boolean(parsed.record?.needs_learner_confirmation),
  };

  if (safeRecord.action === "complete" && safeProgress.current_step !== "COMPLETE") {
    safeRecord.action = "ask_question";
  }

  let escalationDraft: EscalationDraft | null = null;
  if (safeRecord.action === "escalate" || parsed.escalation) {
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    const stepId = parsed.escalation?.step_id || safeProgress.current_step;
    escalationDraft = {
      case_id: `ESC-${ts}-${stepId}`,
      reason_code: parsed.escalation?.reason_code || "UNRESOLVED_BLOCKER",
      step_id: stepId,
      summary: redactLearnerInput(parsed.escalation?.summary || "Learner requires instructor review.").sanitized,
      created_at: new Date().toISOString(),
    };
  }

  return {
    reply: parsed.reply,
    record: safeRecord,
    progress: safeProgress,
    secretDetected: secretFound,
    escalation: escalationDraft,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/coach/turn", async (req, res) => {
    try {
      const result = await runCoachTurn(req.body as TurnRequest);
      res.json(result);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Failed to generate coach response.";
      console.error("Coach turn error:", msg);
      res.status(500).json({ error: msg });
    }
  });

  app.post("/api/coach/scenario-test", async (req, res) => {
    try {
      const { scenarioId, prompt, progress, history } = req.body as {
        scenarioId: string;
        prompt: string;
        progress: ProgressBlock;
        history?: Array<{ role: "coach" | "learner"; content: string }>;
      };
      const result = await runCoachTurn({
        message: prompt,
        history: history || [],
        progress,
      });
      res.json({ scenarioId, ...result });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Scenario test failed.";
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("/{*splat}", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`H9loop Explorer Coach server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
