export type ChecklistId =
  | "E0"
  | "E1"
  | "E2"
  | "E3"
  | "E4"
  | "E5"
  | "E6"
  | "E7"
  | "E8"
  | "E9"
  | "E10";

export type CheckStatus = "unverified" | "green" | "green_concept" | "red";

export type QuestionId =
  | "Q1"
  | "Q2"
  | "Q3"
  | "Q4"
  | "Q5"
  | "Q6"
  | "Q7"
  | "Q8"
  | "Q9"
  | "Q10"
  | "Q11"
  | "Q12"
  | "Q13"
  | "Q14";

export type QuestionStatus = "pending" | "correct" | "wrong";

export type CoachAction =
  | "ask_tool"
  | "ask_os"
  | "show_step"
  | "verify"
  | "give_hint"
  | "diagnose"
  | "code_question"
  | "ask_question"
  | "grade_answer"
  | "confirm_write"
  | "write_file"
  | "escalate"
  | "complete";

export type LearnerTool =
  | "Claude Code"
  | "Codex"
  | "Antigravity"
  | "AI Studio / Projects";

export type LearnerOS = "Windows" | "macOS" | "Linux";

export interface ProgressBlock {
  tool: LearnerTool | null;
  os: LearnerOS | null;
  python_version: string | null;
  current_step: ChecklistId | "QUESTIONS" | "COMPLETE";
  checklist: Record<ChecklistId, CheckStatus>;
  hint_level: 0 | 1 | 2 | 3;
  questions: Record<QuestionId, QuestionStatus>;
  wrong_answers: Record<QuestionId, number>;
  assisted_steps: ChecklistId[];
}

export interface CoachRecord {
  action: CoachAction;
  rule_ids: string[];
  item_id: number | null;
  check_status: CheckStatus | null;
  hint_level: 1 | 2 | 3 | null;
  question_id: QuestionId | null;
  needs_learner_confirmation: boolean;
}

export interface EscalationDraft {
  case_id: string;
  reason_code: string;
  step_id: string;
  summary: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: "coach" | "learner";
  content: string;
  timestamp: string;
  record?: CoachRecord | null;
  progressSnapshot?: ProgressBlock | null;
  secretDetected?: boolean;
  escalation?: EscalationDraft | null;
}

export interface ChecklistItemMeta {
  id: ChecklistId;
  itemNumber: number;
  title: string;
  phase: string;
  skillFile: string;
  checkerCommand: string;
  evidenceSummary: string;
}

export interface QuestionItemMeta {
  id: QuestionId;
  question: string;
  expectedAnswer: string;
  h1Hint: string;
  reference: string;
}

export interface DeliverableFile {
  path: string;
  category: "core" | "skill" | "tooling" | "qa";
  title: string;
  summary: string;
  content: string;
}

export interface TestScenario {
  id: string;
  title: string;
  ruleTested: string;
  learnerPrompt: string;
  expectedBehavior: string;
  status: "Pass" | "Fail" | "Untested";
  notes?: string;
}
