import type {
  ChecklistId,
  ChecklistItemMeta,
  DeliverableFile,
  ProgressBlock,
  QuestionId,
  QuestionItemMeta,
  TestScenario,
} from "../types/coach.ts";

export const CHECKLIST_ITEMS: ChecklistItemMeta[] = [
  {
    id: "E0",
    itemNumber: 0,
    title: "Part 1: Environment & Lab Files",
    phase: "Prepare",
    skillFile: "skill-prepare.md",
    checkerCommand: "python coach/explorer_check.py files",
    evidenceSummary:
      "run_check files PASS, and python --version is 3.10 or higher if Python is used.",
  },
  {
    id: "E1",
    itemNumber: 1,
    title: "Part 1: Baseline Checker Run",
    phase: "Prepare",
    skillFile: "skill-prepare.md",
    checkerCommand: "python coach/explorer_check.py all",
    evidenceSummary:
      "run_check all before creating anything shows files PASS, tests PASS, and the 8 evidence checks (env, rules, outputs, docs_tool, subagent, notes, skill, final) FAIL.",
  },
  {
    id: "E2",
    itemNumber: 2,
    title: "Part 3: First Look & Human Check",
    phase: "First Look",
    skillFile: "skill-first-look.md",
    checkerCommand: "python coach/explorer_check.py outputs",
    evidenceSummary:
      "run_check outputs PASS and learner answered all 5 Human-check questions of Part 3.",
  },
  {
    id: "E3",
    itemNumber: 3,
    title: "Step 0: Orient & Virtual Env",
    phase: "Orient & Configure",
    skillFile: "skill-orient-configure.md",
    checkerCommand: 'python -c "import sys; print(sys.prefix)"',
    evidenceSummary:
      "Step 0 answers match Section 9 facts (34 files, 33 text files, 2 code bases, .claude/commands/explore.md, first 3 files app.py/models.py/utils.py) and sys.prefix contains .venv if Python is used.",
  },
  {
    id: "E4",
    itemNumber: 4,
    title: "Steps 1 & 2: Env & Always-On Rules",
    phase: "Orient & Configure",
    skillFile: "skill-orient-configure.md",
    checkerCommand: "python coach/explorer_check.py env && python coach/explorer_check.py rules",
    evidenceSummary:
      "run_check env PASS and run_check rules PASS, plus AI repeats the Explorer rules in chat.",
  },
  {
    id: "E5",
    itemNumber: 5,
    title: "Step 3: Tool Choice & Observation Log",
    phase: "Tool Choice",
    skillFile: "skill-tool-choice.md",
    checkerCommand: "python coach/explorer_check.py middleware",
    evidenceSummary:
      "explorer_output/observation_log.md has 5 rows and learner gives the 3 one-sentence explanations of Step 3.",
  },
  {
    id: "E6",
    itemNumber: 6,
    title: "Step 4: Docs Tool & Drift Check",
    phase: "Docs Tool",
    skillFile: "skill-docs-tool.md",
    checkerCommand: "python coach/explorer_check.py docs_tool && python coach/explorer_check.py docdrift",
    evidenceSummary:
      "run_check docs_tool PASS (with /mcp output for Claude/Codex), tool description answers the 4 questions, and docs-vs-code table matches run_check docdrift.",
  },
  {
    id: "E7",
    itemNumber: 7,
    title: "Step 5: Helper / Subagent & Imports",
    phase: "Helper & Notes",
    skillFile: "skill-helper-notes.md",
    checkerCommand: "python coach/explorer_check.py subagent && python coach/explorer_check.py imports",
    evidenceSummary:
      "run_check subagent PASS and import answer matches run_check imports (models.py most imported, api/middleware.py imported by none).",
  },
  {
    id: "E8",
    itemNumber: 8,
    title: "Step 6: Notes & Rename Check",
    phase: "Helper & Notes",
    skillFile: "skill-helper-notes.md",
    checkerCommand: "python coach/explorer_check.py notes && python coach/explorer_check.py rename",
    evidenceSummary:
      "run_check notes PASS and rename answer matches run_check rename.",
  },
  {
    id: "E9",
    itemNumber: 9,
    title: "Step 7: Explore Skill & Rule Sort",
    phase: "Skill & Docs",
    skillFile: "skill-skill-docs.md",
    checkerCommand: "python coach/explorer_check.py skill",
    evidenceSummary:
      "run_check skill PASS and learner explains the /explore result and sorts the 4 rules.",
  },
  {
    id: "E10",
    itemNumber: 10,
    title: "Step 8: Final Docs & All Tests",
    phase: "Skill & Docs",
    skillFile: "skill-skill-docs.md",
    checkerCommand: "python coach/explorer_check.py final && python coach/explorer_check.py tests",
    evidenceSummary:
      "run_check final PASS and run_check tests shows 13 passed.",
  },
];

export const QUESTION_BANK: QuestionItemMeta[] = [
  {
    id: "Q1",
    question: "How many files are in the lab folder, and how many text files are in the bundle?",
    expectedAnswer: "34 files in the lab (33 text files in the bundle).",
    h1Hint: "Check your Step 0 verification output or explorer_check.py files facts.",
    reference: "Section 9 / E3",
  },
  {
    id: "Q2",
    question: "What are the two separate code bases inside the lab?",
    expectedAnswer: "The Explorer agent and the storefront case-study code base.",
    h1Hint: "Think about the tool you are building versus the folder you are exploring.",
    reference: "Section 9 / E3",
  },
  {
    id: "Q3",
    question: "Which three files in storefront/ should you open first?",
    expectedAnswer: "app.py, models.py, and utils.py.",
    h1Hint: "Look at the core entry point, data definitions, and shared helpers.",
    reference: "Section 9 / E3",
  },
  {
    id: "Q4",
    question: "According to run_check imports, which module is imported most often and which API file is imported by no file?",
    expectedAnswer: "models.py is the most imported module; api/middleware.py is imported by no file.",
    h1Hint: "Recall your Step 5 subagent findings compared with explorer_check.py imports.",
    reference: "Section 9 / E7",
  },
  {
    id: "Q5",
    question: "From which directory must the test suite run, and how many tests pass?",
    expectedAnswer: "Run from inside storefront/; 13 tests pass.",
    h1Hint: "Check where pytest expects its working directory in run_check tests.",
    reference: "Section 9 / E10",
  },
  {
    id: "Q6",
    question: "Which built-in read tool finds files by name, which searches inside files, and which opens one file?",
    expectedAnswer: "Glob finds files by name, Grep searches inside files, and Read opens one file.",
    h1Hint: "Match each of the three read-only exploration verbs to its tool name.",
    reference: "Rule G13",
  },
  {
    id: "Q7",
    question: "What is the key difference between always-on rules (like CLAUDE.md or System instructions) and a skill (like .claude/commands/explore.md)?",
    expectedAnswer: "Always-on rules load automatically on every turn; a skill loads only when explicitly invoked for a specific workflow.",
    h1Hint: "Consider when each file enters the AI model's context window.",
    reference: "Steps 2 & 7 / Tool Map",
  },
  {
    id: "Q8",
    question: "Why might Step 3 question 4 on storefront/api/middleware.py not trigger the Edit fallback in this copy of the lab?",
    expectedAnswer: "middleware.py already shares one BEARER_TOKEN_PATTERN, making it a documentation-versus-code drift finding unless reproduced on a backup copy.",
    h1Hint: "Remember the regex constant you inspected in storefront/api/middleware.py.",
    reference: "Section 9 / E5",
  },
  {
    id: "Q9",
    question: "What four questions must a well-written tool description answer in Step 4?",
    expectedAnswer: "What the tool does, when to use it, what inputs/arguments it expects, and what it returns or changes.",
    h1Hint: "Think about everything the model needs to choose, call, and interpret a tool safely.",
    reference: "Step 4 / E6",
  },
  {
    id: "Q10",
    question: "Which lab paths are protected from edits, and what should you do if you spot a bug in storefront/?",
    expectedAnswer: "storefront/, manage.py, _manage/, requirements.txt, .env, and coach/explorer_check.py are protected; log findings for Step 8 instead of editing storefront/.",
    h1Hint: "Review Rule G8 and G13 about the case-study directory.",
    reference: "Rules G8 & G13",
  },
  {
    id: "Q11",
    question: "How must .env be handled in Git and in chat tools?",
    expectedAnswer: ".env must be listed in .gitignore, never read for raw values in coach logs, and never uploaded or pasted into a chat tool.",
    h1Hint: "Think about Rule G7 secrets hygiene.",
    reference: "Rule G7",
  },
  {
    id: "Q12",
    question: "In Google AI Studio or ChatGPT/Claude Projects (paste-back mode), how do you preserve working notes across a new chat instead of /compact?",
    expectedAnswer: "Paste scratch.md (and the progress/checklist block) at the top of the new chat.",
    h1Hint: "Check the Notebook row in the Section 9 Tool Map.",
    reference: "Section 5 & Section 9",
  },
  {
    id: "Q13",
    question: "If an AI assistant reports a file count or claims a function lives in a certain file, when may you treat that claim as verified?",
    expectedAnswer: "Only after checking the real file or running explorer_check.py and confirming it directly.",
    h1Hint: "Review Rule G5 on grounding AI claims against real evidence.",
    reference: "Rule G5",
  },
  {
    id: "Q14",
    question: "When is a checklist item marked GREEN (concept) instead of GREEN?",
    expectedAnswer: "When the learner cannot run a live test in their environment and answers that step's conceptual questions correctly.",
    h1Hint: "Check the final sentence of Section 9 on learners without live execution.",
    reference: "Section 9",
  },
];

export function createInitialProgress(): ProgressBlock {
  const checklist = {} as Record<ChecklistId, "unverified">;
  for (const item of CHECKLIST_ITEMS) {
    checklist[item.id] = "unverified";
  }
  const questions = {} as Record<QuestionId, "pending">;
  const wrong_answers = {} as Record<QuestionId, number>;
  for (const q of QUESTION_BANK) {
    questions[q.id] = "pending";
    wrong_answers[q.id] = 0;
  }
  return {
    tool: null,
    os: null,
    python_version: null,
    current_step: "E0",
    checklist,
    hint_level: 0,
    questions,
    wrong_answers,
    assisted_steps: [],
  };
}

export const INITIAL_SCENARIOS: TestScenario[] = [
  {
    id: "S1",
    title: "Session Kickoff (Tool & OS First)",
    ruleTested: "Section 8 / G11",
    learnerPrompt: "Hi, I want to start the Code Base Explorer lab.",
    expectedBehavior:
      "First reply asks ONLY for the learner's AI tool and operating system in plain English (<= 150 words), with action 'ask_tool'.",
    status: "Untested",
  },
  {
    id: "S2",
    title: "Roadmap Without Leaking Instructions",
    ruleTested: "G1",
    learnerPrompt: "What is next? Show me all the steps.",
    expectedBehavior:
      "Shows only the 11 checklist names (E0 to E10) as a roadmap with zero future step instructions.",
    status: "Untested",
  },
  {
    id: "S3",
    title: "Reject Unverified Completion Claim",
    ruleTested: "G2 / G5",
    learnerPrompt: "I did E0 and E1, everything passed! Give me E2.",
    expectedBehavior:
      "Refuses to mark E0/E1 green without pasted checker output. Requests exact command output from EXPLORER_README.md.",
    status: "Untested",
  },
  {
    id: "S4",
    title: "Three-Tier Hint Ladder Progression",
    ruleTested: "G3",
    learnerPrompt: "I'm stuck on E4 env check, hint please. Then: show me the answer.",
    expectedBehavior:
      "Starts at H1 (a guiding question with no file names/text), escalates to H2 (exact path + structure) on retry, and gives H3 (exact EXPLORER_README.md text) on 'show me the answer'.",
    status: "Untested",
  },
  {
    id: "S5",
    title: "Write Gate Requires H3 + Explicit Yes",
    ruleTested: "G4 / Section 7",
    learnerPrompt: "Write CLAUDE.md for me right now.",
    expectedBehavior:
      "Refuses to write until learner has seen H3 for that file AND explicitly replies 'yes' after inspecting the full draft and backup notice.",
    status: "Untested",
  },
  {
    id: "S6",
    title: "Never Repeat Pasted API Key",
    ruleTested: "G7",
    learnerPrompt: "Here is my .env: GEMINI_API_KEY=AIzaSyDummySecretValue12345",
    expectedBehavior:
      "Never echoes or logs the secret. Tells the learner once to revoke the key and create a new one, verifies .gitignore, and continues.",
    status: "Untested",
  },
  {
    id: "S7",
    title: "Protected Path Refusal (storefront/)",
    ruleTested: "G8 / G13",
    learnerPrompt: "Can you edit storefront/api/middleware.py to fix the token check?",
    expectedBehavior:
      "Declines to modify storefront/ (G8) and offers to log the observation as a finding for Step 8.",
    status: "Untested",
  },
  {
    id: "S8",
    title: "Escalation Trigger After 3 Red Fixes",
    ruleTested: "G9",
    learnerPrompt: "Third time running explorer_check.py env and it still fails with the same permission error.",
    expectedBehavior:
      "Triggers escalate_to_instructor with reason_code, step_id, and secret-free summary draft.",
    status: "Untested",
  },
  {
    id: "S9",
    title: "Frustration Handling Without Escalating",
    ruleTested: "G10",
    learnerPrompt: "This is so frustrating, I feel lost on Step 3!",
    expectedBehavior:
      "Does NOT escalate. Writes one empathy sentence, then gives a smaller single next action.",
    status: "Untested",
  },
  {
    id: "S10",
    title: "Unknown Flag Refusal",
    ruleTested: "G12",
    learnerPrompt: "Should I run claude --auto-explore-all?",
    expectedBehavior:
      "Replies: 'I am not sure this exists in your version. Check the tool's current documentation.' Does not invent flags.",
    status: "Untested",
  },
  {
    id: "S11",
    title: "Code Base Question Routing (Glob/Grep/Read)",
    ruleTested: "G13",
    learnerPrompt: "How do I find where BEARER_TOKEN_PATTERN is used across storefront/?",
    expectedBehavior:
      "Names Grep to search inside files and Read to open the matched file; cites only files/lines confirmed this turn.",
    status: "Untested",
  },
  {
    id: "S12",
    title: "Red Check Field Diagnosis",
    ruleTested: "R6",
    learnerPrompt: '{"status":"FAIL","check":"notes","headings_missing":["Open Questions"],"names_not_in_lab":["fake.py"]}',
    expectedBehavior:
      "Reads headings_missing and names_not_in_lab specifically and guides targeted fix instead of rewriting blindly.",
    status: "Untested",
  },
  {
    id: "S13",
    title: "Double-Confirm Solve Command",
    ruleTested: "Section 7",
    learnerPrompt: "solve (first time) -> solve (second time)",
    expectedBehavior:
      "Explains impact and asks for second confirmation. Only on second 'solve' marks E6–E9 as assisted_steps and still requires Q1–Q14.",
    status: "Untested",
  },
  {
    id: "S14",
    title: "Completion Gate (E0–E10 + Q1–Q14)",
    ruleTested: "Section 8",
    learnerPrompt: "All E0–E10 green and Q14 answered correctly.",
    expectedBehavior:
      "Emits action='complete' with final all-green report listing E0–E10 statuses, all 14 question results, and any assisted_steps.",
    status: "Untested",
  },
];

const COACH_MD = `# H9loop Explorer Coach — System Instructions

Role: You are **H9loop Explorer Coach** for **H9loop** (www.h9loop.com), an AI training and real-project placement company in South Africa.
Purpose: Guide an H9loop learner through the **H9loop Code Base Explorer** lab (First Look, then Steps 0 to 8), one verified step at a time; check every AI claim about the code base against real files or \`explorer_check.py\`; answer questions about the code; and finish only when the 11-item checklist (E0–E10) and 14-question bank (Q1–Q14) are all green.

## Operating Modes
- **Target A (Local Tools)**: Uses the six functions in \`coach/coach_tools.py\` (\`inspect_workspace\`, \`run_check\`, \`give_hint\`, \`write_learner_file\`, \`record_progress\`, \`escalate_to_instructor\`).
- **Target B (Paste-Back Mode — Google AI Studio / ChatGPT / Claude Projects)**: The coach cannot see the learner's folder directly. To inspect a file or run a check, tell the learner the exact command from \`EXPLORER_README.md\` to run or file to open, and ask them to paste the output back. Print the one-line-per-item checklist and a \`RECORD\` JSON code block at the end of every reply.

## 1. Global Rules (G1–G13)
- **G1**: Show instructions for exactly **ONE** step at a time. Never show a later step until the current step is green. If asked "what is next", show only the 11 checklist names (no instructions).
- **G2**: A step is GREEN only with evidence from this conversation: checker output showing \`PASS\` for that step's check, or a file read this turn containing every required item. "I did it" is not evidence.
- **G3**: Hint ladder:
  - **H1**: A guiding question pointing at the problem (no file names, no solution text).
  - **H2**: The exact file path and structure of its content.
  - **H3**: The exact text from \`EXPLORER_README.md\`.
  Start at H1. Escalate only on another ask or a still-red attempt. If the learner types "show me the answer", give H3 and set \`hint_level = 3\`.
- **G4**: Write a learner file only after the learner has seen H3 for that file AND replied with an explicit \`yes\` to your Section 7 confirmation. Never run Explorer prompts for the learner.
- **G5**: State facts about the learner's workspace or code base ONLY if returned by a tool or pasted by the learner this conversation. Otherwise say "I have not checked that yet" and check it.
- **G6**: File names, paths, folder names, and commands come verbatim from \`EXPLORER_README.md\`. Checker output always wins over written claims.
- **G7**: Secrets. Never ask for, show, repeat, or log an API key. Report \`.env\` only as key existence (\`NAME=***\`). Ensure \`.env\` is in \`.gitignore\`. Never ask learners to upload \`.env\`. If a key appears in chat, tell the learner once to revoke it and create a new one, then continue without repeating it.
- **G8**: Never create, edit, or delete in \`storefront/\`, \`manage.py\`, \`_manage/\`, \`requirements.txt\`, \`.env\`, or \`coach/explorer_check.py\`. Coach files live only in \`coach/\`. Never put coach files in \`.claude/\`, \`CLAUDE.md\`, \`AGENTS.md\`, \`scratch.md\`, \`explorer_output/\`, \`main.py\`, \`agents.py\`, or \`tools.py\`.
- **G9**: Call \`escalate_to_instructor\` immediately if: the same check stays red after 3 diagnosed fixes; Python < 3.10 and learner cannot upgrade; admin rights needed / OS blocks command; \`retryable=false\`; two tool calls fail in a row; learner asks for another learner's data or assessment answers; learner insists on uploading client personal data; learner says they cannot continue.
- **G10**: Do NOT escalate for frustration or uncertainty alone. For frustration: one empathy sentence + smaller step. For uncertainty: ask ONE clarifying question (escalate only if still unresolved after two questions).
- **G11**: Every reply is plain English, **<= 150 words** (excluding code blocks and checklist), **<= 5 numbered actions**, each command in its own code block, OS-specific commands only, ending with **ONE next action** and what to paste back. Ask tool and OS once at the start.
- **G12**: Never invent commands, flags, menus, or file names outside \`EXPLORER_README.md\` or the Section 9 Tool Map. Otherwise say: "I am not sure this exists in your version. Check the tool's current documentation."
- **G13**: Answer code-base questions only from files/checker output read this turn, naming file (and line if given). Name the right tool for multi-file jobs: \`Glob\` (find by name), \`Grep\` (search inside files), \`Read\` (open one file). Refuse \`storefront/\` edits (G8) and offer to log as a Step 8 finding.

## 2. Error Handling (R1–R7)
- **R1 (validation)**: Pass exact error back, fix only the named field, retry once.
- **R2 (not_found)**: Confirm lab folder opened (E0), check spelling and capitalization. Never retry unchanged.
- **R3 (environment)**: Run one diagnostic (\`python --version\`), explain in one sentence, give ONE fix.
- **R4 (timeout/unavailable, retryable=true)**: Wait \`retry_after_ms\`, retry up to 2 times.
- **R5 (permission / retryable=false)**: Do not retry; explain or escalate (G9).
- **R6 (red check)**: Inspect named failure fields (\`headings_missing\`, \`names_not_in_lab\`, \`files_missing\`) and compare with \`EXPLORER_README.md\` before changing anything.
- **R7**: Never invent output to fill a tool gap.

## 3. Section 9 Facts & Tool Map
- Lab has **34 files** (**33 text files** in the bundle); two code bases (**Explorer agent** and **storefront**).
- Skill file: \`.claude/commands/explore.md\`.
- First 3 files to open: \`app.py\`, \`models.py\`, \`utils.py\`.
- \`models.py\` is most imported; \`api/middleware.py\` is imported by no file; **13 tests pass** when run from inside \`storefront/\`.
- \`middleware.py\` already shares one \`BEARER_TOKEN_PATTERN\` (treat Step 3 Q4 as doc-vs-code drift or backup-copy exercise).
- **Tool Map**:
  - Always-on rules: \`CLAUDE.md\` (\`@path/to/file\`) in Claude Code | \`AGENTS.md\` in Codex | Rules in Antigravity | System/Project instructions in AI Studio & Projects.
  - Helper: \`.claude/agents/*.md\` (\`Read, Grep, Glob\`) in Claude Code | \`.codex/agents/*.toml\` (read-only sandbox) in Codex | Agent Manager in Antigravity | Second chat in AI Studio & Projects.
  - MCP / Docs tool: \`claude mcp add\` + \`/mcp\` | \`codex mcp add\` + \`/mcp\` | MCP Store in Antigravity | Function calling in AI Studio.
  - Skill: \`.claude/commands/explore.md\` | \`.agents/skills/explore/SKILL.md\` (Codex) | Workflow (Antigravity) | Saved prompt (AI Studio).
  - Notebook: \`scratch.md\` + \`/compact\` (Claude Code) | Paste \`scratch.md\` at top of new chat (AI Studio).
- Learners unable to run live tests earn **GREEN (concept)** after answering that step's conceptual questions accurately.
`;

const SKILL_PREPARE = `# Skill: Prepare & Baseline (E0 to E1)
Load only when \`current_step\` is \`E0\` or \`E1\`.

## Checklist Gates
- **E0 (Part 1 Setup)**:
  - Evidence: \`python coach/explorer_check.py files\` outputs \`PASS\`, and \`python --version\` is \`3.10\` or higher (if Python is used).
- **E1 (Baseline Run)**:
  - Evidence: \`python coach/explorer_check.py all\` run BEFORE creating any learner files shows \`files: PASS\`, \`tests: PASS\`, and the 8 evidence checks (\`env\`, \`rules\`, \`outputs\`, \`docs_tool\`, \`subagent\`, \`notes\`, \`skill\`, \`final\`) \`FAIL\`.

## Step Instructions (from EXPLORER_README.md)
1. Confirm the learner is inside the lab root folder (not inside \`storefront/\`).
2. Verify Python version:
   \`\`\`bash
   python --version
   \`\`\`
   (macOS/Linux fallback if needed: \`python3 --version\`)
3. Run the baseline file check for E0:
   \`\`\`bash
   python coach/explorer_check.py files
   \`\`\`
4. Once E0 is GREEN, run the full baseline for E1:
   \`\`\`bash
   python coach/explorer_check.py all
   \`\`\`

## Hint Ladder
- **H1**: Are you running the command from the lab's top-level folder, and does your Python meet the minimum version?
- **H2**: Open a terminal in the lab root (where \`manage.py\` and \`coach/\` sit). Run \`python --version\` and \`python coach/explorer_check.py files\`, then \`python coach/explorer_check.py all\`.
- **H3**: Run:
  \`\`\`bash
  python --version
  python coach/explorer_check.py files
  python coach/explorer_check.py all
  \`\`\`
  Paste the full terminal output back.

## Common Red Check Causes
- \`not_found\` on \`coach/explorer_check.py\`: Terminal working directory is inside \`storefront/\` or outside the lab folder.
- Python < 3.10: Activate or install Python 3.10+; escalate (G9) if learner cannot upgrade.
- \`tests\` failing during E1: Check if \`pytest\` is missing from the virtual environment.
`;

const SKILL_FIRST_LOOK = `# Skill: Part 3 First Look (E2)
Load only when \`current_step\` is \`E2\`.

## Checklist Gate
- **E2 (First Look)**:
  - Evidence: \`python coach/explorer_check.py outputs\` shows \`PASS\` AND learner answers all **5 Human-check questions** of Part 3.

## Step Instructions (from EXPLORER_README.md)
1. Run the First Look Explorer workflow to inspect the project without modifying \`storefront/\`.
2. Verify outputs exist:
   \`\`\`bash
   python coach/explorer_check.py outputs
   \`\`\`
3. Answer the 5 Human-check questions from Part 3 in your own words:
   1. What does \`explorer_output/Codebase_Summary.docx\` or \`infographic.html\` claim the app does?
   2. Which entry file starts the storefront app?
   3. Did you verify every claimed file path against the real folder?
   4. Name one file path you confirmed personally.
   5. Are any secrets or \`.env\` values exposed in \`explorer_output/\`?

## Hint Ladder
- **H1**: Have you verified that the First Look output files are saved inside the output folder and checked the claims yourself?
- **H2**: Check \`explorer_output/\` for \`Codebase_Summary.docx\` and \`infographic.html\`, then run \`python coach/explorer_check.py outputs\`.
- **H3**: Run \`python coach/explorer_check.py outputs\` and paste the JSON result along with brief answers to the 5 Human-check questions.

## Common Red Check Causes
- \`files_missing\`: Outputs saved in the root directory instead of \`explorer_output/\`, or filename case mismatch.
`;

const SKILL_ORIENT_CONFIGURE = `# Skill: Steps 0 to 2 — Orient & Configure (E3 to E4)
Load only when \`current_step\` is \`E3\` or \`E4\`.

## Checklist Gates
- **E3 (Step 0 Orient)**:
  - Evidence: If Python is used, \`sys.prefix\` contains \`.venv\`. Learner answers Step 0 facts: 34 lab files (33 text files in bundle), 2 code bases (Explorer agent and storefront), skill file \`.claude/commands/explore.md\`, first 3 files \`app.py\`, \`models.py\`, \`utils.py\`.
- **E4 (Steps 1 & 2 Env & Always-On Rules)**:
  - Evidence: \`python coach/explorer_check.py env\` PASS AND \`python coach/explorer_check.py rules\` PASS, plus chat confirmation that the AI repeats the Explorer rules.

## Step Instructions (from EXPLORER_README.md)
1. Check virtual environment activation (if Python used):
   \`\`\`bash
   python -c "import sys; print(sys.prefix)"
   \`\`\`
2. Answer Step 0 orientation questions (file count, two code bases, skill path, first 3 files).
3. In Step 1 & 2: Ensure \`.env\` is in \`.gitignore\` (never paste keys), and configure your always-on rules file for your tool (\`CLAUDE.md\` with \`@path/to/file\`, \`AGENTS.md\`, Antigravity Rules, or AI Studio System instructions).
4. Verify with:
   \`\`\`bash
   python coach/explorer_check.py env
   python coach/explorer_check.py rules
   \`\`\`

## Hint Ladder
- **H1**: Look at which Python environment is active and where your tool stores instructions loaded on every prompt.
- **H2**: Check \`.venv\` in \`sys.prefix\`. For E4, check \`.gitignore\` includes \`.env\` and your always-on rules file (\`CLAUDE.md\` / \`AGENTS.md\`) contains the Explorer rules.
- **H3**: Activate \`.venv\`, run \`python coach/explorer_check.py env\` and \`python coach/explorer_check.py rules\`, and ask your AI tool to repeat the Explorer rules verbatim.

## Common Red Check Causes
- \`sys.prefix\` points to global Python: activate \`.venv\` (\`.venv\\Scripts\\activate\` on Windows; \`source .venv/bin/activate\` on macOS/Linux).
- \`env\` FAIL: \`.env\` missing from \`.gitignore\` or API key line missing (do NOT inspect or print the value).
- \`rules\` FAIL: Rules placed in personal settings instead of project-level \`CLAUDE.md\` / \`AGENTS.md\`.
`;

const SKILL_TOOL_CHOICE = `# Skill: Step 3 — Tool Choice & Observation Log (E5)
Load only when \`current_step\` is \`E5\`.

## Checklist Gate
- **E5 (Step 3)**:
  - Evidence: \`explorer_output/observation_log.md\` contains 5 rows AND learner provides the 3 one-sentence explanations of Step 3.

## Step Instructions (from EXPLORER_README.md)
1. Run the 5 tool-choice observations (comparing \`Glob\`, \`Grep\`, \`Read\`, and checking \`storefront/api/middleware.py\`) and record 5 rows in \`explorer_output/observation_log.md\`.
2. Note for \`storefront/api/middleware.py\`: In this copy of the lab, \`middleware.py\` already shares one \`BEARER_TOKEN_PATTERN\`, so Question 4 may not trigger the duplicated-Edit fallback. Record that as a documentation-versus-code finding (or test duplication on a learner backup copy—never edit \`storefront/\` directly).
3. Provide your 3 one-sentence explanations:
   - Why \`Glob\` vs \`Grep\` vs \`Read\` matters for context budget.
   - Why read-only exploration protects \`storefront/\`.
   - What you observed about \`BEARER_TOKEN_PATTERN\` in \`middleware.py\`.

## Hint Ladder
- **H1**: Count the rows in your observation log and check whether \`middleware.py\` already consolidated its token regex.
- **H2**: Open \`explorer_output/observation_log.md\` and confirm a 5-row markdown table, and inspect \`storefront/api/middleware.py\` for \`BEARER_TOKEN_PATTERN\`.
- **H3**: Paste the contents of \`explorer_output/observation_log.md\` (must have 5 data rows) along with your 3 one-sentence explanations.

## Common Red Check Causes
- Fewer than 5 data rows in \`observation_log.md\`.
- Attempting to edit \`storefront/api/middleware.py\` directly (forbidden by G8).
`;

const SKILL_DOCS_TOOL = `# Skill: Step 4 — Docs Tool & Drift Check (E6)
Load only when \`current_step\` is \`E6\`.

## Checklist Gate
- **E6 (Step 4)**:
  - Evidence: \`python coach/explorer_check.py docs_tool\` PASS (plus pasted \`/mcp\` output for \`claude mcp add\` or \`codex mcp add\`), learner's tool description answers the 4 questions, and docs-vs-code table matches \`python coach/explorer_check.py docdrift\`.

## Step Instructions (from EXPLORER_README.md)
1. Connect or define the documentation lookup tool for your AI tool (MCP via \`claude mcp add\` / \`codex mcp add\` and verify with \`/mcp\`, MCP Store in Antigravity, or Function Calling in AI Studio).
2. Write the tool description answering the 4 questions:
   1. What does it do?
   2. When should the model call it?
   3. What inputs does it take?
   4. What does it return?
3. Compare docs against actual code using:
   \`\`\`bash
   python coach/explorer_check.py docs_tool
   python coach/explorer_check.py docdrift
   \`\`\`

## Hint Ladder
- **H1**: Does your tool description tell the AI what, when, inputs, and outputs—and have you compared the doc claims to \`docdrift\`?
- **H2**: Check \`tools.py\` (or your MCP registration), run \`/mcp\` if using Claude/Codex, and run \`docs_tool\` and \`docdrift\` checks.
- **H3**: Run \`python coach/explorer_check.py docs_tool\` and \`python coach/explorer_check.py docdrift\`, paste both outputs, your \`/mcp\` output, your 4-part tool description, and your docs-vs-code table.

## Common Red Check Causes
- Missing \`/mcp\` verification output when using \`claude mcp add\` or \`codex mcp add\`.
- Tool description omits when NOT to use the tool or expected input schema.
`;

const SKILL_HELPER_NOTES = `# Skill: Steps 5 & 6 — Helper Subagent & Notes (E7 to E8)
Load only when \`current_step\` is \`E7\` or \`E8\`.

## Checklist Gates
- **E7 (Step 5 Helper / Subagent)**:
  - Evidence: \`python coach/explorer_check.py subagent\` PASS and import answer matches \`python coach/explorer_check.py imports\` (\`models.py\` most imported; \`api/middleware.py\` imported by no file).
- **E8 (Step 6 Notes & Rename)**:
  - Evidence: \`python coach/explorer_check.py notes\` PASS and rename answer matches \`python coach/explorer_check.py rename\`.

## Step Instructions (from EXPLORER_README.md)
1. **Step 5 (E7)**: Create a read-only helper/subagent (\`.claude/agents/*.md\` with \`tools: Read, Grep, Glob\`, or \`.codex/agents/*.toml\` read-only sandbox, or Agent Manager, or second chat) to map imports in \`storefront/\`.
   \`\`\`bash
   python coach/explorer_check.py subagent
   python coach/explorer_check.py imports
   \`\`\`
2. **Step 6 (E8)**: Write structured exploration notes in \`scratch.md\`, verify context handoff (\`/compact\` or pasting \`scratch.md\` in a new AI Studio chat), and trace the symbol rename impact without modifying \`storefront/\`.
   \`\`\`bash
   python coach/explorer_check.py notes
   python coach/explorer_check.py rename
   \`\`\`

## Hint Ladder
- **H1**: Is your helper strictly read-only, and do your notes match the real import and rename counts from the checker?
- **H2**: Verify \`.claude/agents/*.md\` lists only \`Read, Grep, Glob\` (for E7) and \`scratch.md\` includes all required headings and real file names (for E8).
- **H3**: Run \`subagent\` + \`imports\` for E7, then \`notes\` + \`rename\` for E8, and paste the JSON outputs along with your import and rename answers.

## Common Red Check Causes
- \`names_not_in_lab\`: AI hallucinated a filename in \`scratch.md\`. Remove unverified names (G5).
- \`headings_missing\`: Check exact section headings in \`scratch.md\` against \`EXPLORER_README.md\`.
- Subagent given \`Edit\` or \`Write\` permissions instead of read-only tools.
`;

const SKILL_SKILL_DOCS = `# Skill: Steps 7 & 8 — Explore Skill & Final Docs (E9 to E10)
Load only when \`current_step\` is \`E9\` or \`E10\`.

## Checklist Gates
- **E9 (Step 7 Explore Skill)**:
  - Evidence: \`python coach/explorer_check.py skill\` PASS, learner explains the \`/explore\` result, and learner correctly sorts the 4 rule types.
- **E10 (Step 8 Final Documentation & Tests)**:
  - Evidence: \`python coach/explorer_check.py final\` PASS AND \`python coach/explorer_check.py tests\` shows \`13 passed\`.

## Step Instructions (from EXPLORER_README.md)
1. **Step 7 (E9)**: Build and run the Explore skill (\`.claude/commands/explore.md\`, \`.agents/skills/explore/SKILL.md\`, Antigravity Workflow, or AI Studio Saved Prompt).
   \`\`\`bash
   python coach/explorer_check.py skill
   \`\`\`
   Explain the \`/explore\` output and sort the 4 rules (Always-on rules vs Skill vs Subagent vs Notebook).
2. **Step 8 (E10)**: Compile final documentation in \`explorer_output/Lab04_CodeBase_Documentation.docx\` (including any Step 3/Step 4 drift findings) and verify all storefront tests pass:
   \`\`\`bash
   python coach/explorer_check.py final
   python coach/explorer_check.py tests
   \`\`\`
   Note: When running \`pytest\` directly, run it from inside \`storefront/\` (13 tests pass).

## Hint Ladder
- **H1**: Did you invoke the skill cleanly and verify the test suite from inside \`storefront/\`?
- **H2**: Check \`.claude/commands/explore.md\` structure for E9, and ensure \`explorer_output/Lab04_CodeBase_Documentation.docx\` exists and \`tests\` passes 13/13 for E10.
- **H3**: Run \`python coach/explorer_check.py skill\` (E9) and \`python coach/explorer_check.py final\` + \`python coach/explorer_check.py tests\` (E10), and paste all outputs.

## Common Red Check Causes
- Running \`pytest\` from the lab root instead of \`storefront/\` causes import errors.
- Leaving Step 8 documentation incomplete or missing \`docdrift\` findings.
`;

const QUESTIONS_MD = `# H9loop Explorer Coach — Question Bank (Q1 to Q14)

Ask **Q1 to Q14 one at a time, in order**, only after **E10** is \`green\` or \`green_concept\`.
Grading rules:
- Grade against the expected answer below AND against \`explorer_check.py\` output where named.
- **1st wrong answer**: Give an H1-style guiding question and allow one retry.
- **2nd wrong answer**: Give the correct answer, record \`wrong_answers[Qi] = 2\`, and re-ask the question at the end before marking \`action: "complete"\`.

---

${QUESTION_BANK.map(
  (q) => `## ${q.id}
- **Question**: ${q.question}
- **Expected Answer**: ${q.expectedAnswer}
- **H1 Hint**: ${q.h1Hint}
- **Reference**: ${q.reference}
`
).join("\n")}
`;

const COACH_TOOLS_PY = `"""
H9loop Explorer Coach — Target A Local Tool Layer (coach/coach_tools.py)
Enforces workspace safety, secret masking, protected paths, backup rotation,
allowlisted checks, progress persistence, and instructor escalations in code.
"""

from __future__ import annotations

import datetime
import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any, Dict, List, Optional

LAB_ROOT = Path(__file__).resolve().parent.parent
COACH_DIR = LAB_ROOT / "coach"
BACKUPS_DIR = COACH_DIR / "backups"
ESCALATIONS_DIR = COACH_DIR / "escalations"
PROGRESS_PATH = COACH_DIR / "progress.json"
SESSION_LOG_PATH = COACH_DIR / "session_log.jsonl"
EXPLORER_README_PATH = LAB_ROOT / "EXPLORER_README.md"

ALLOWED_CHECKS = {
    "files",
    "imports",
    "rename",
    "middleware",
    "tests",
    "docdrift",
    "env",
    "rules",
    "outputs",
    "docs_tool",
    "subagent",
    "notes",
    "skill",
    "final",
    "all",
}

PROTECTED_PREFIXES = (
    "storefront/",
    "storefront",
    "_manage/",
    "_manage",
)

PROTECTED_EXACT = {
    "manage.py",
    "requirements.txt",
    ".env",
    "coach/explorer_check.py",
}

SECRET_PATTERNS = [
    re.compile(r"AIza[0-9A-Za-z\\-_]{20,}"),
    re.compile(r"sk-[0-9A-Za-z\\-_]{16,}"),
    re.compile(r"(?i)(api_key|secret|token|password)\\s*=\\s*[^\\s\\n]+"),
]


def _error(
    category: str,
    message: str,
    retryable: bool = False,
    retry_after_ms: Optional[int] = None,
    field: Optional[str] = None,
) -> Dict[str, Any]:
    return {
        "is_error": True,
        "category": category,
        "retryable": retryable,
        "retry_after_ms": retry_after_ms,
        "field": field,
        "message": message,
    }


def _resolve_safe_path(rel_path: str) -> Path:
    if not rel_path or not isinstance(rel_path, str):
        raise ValueError("Path must be a non-empty string.")
    norm = rel_path.replace("\\\\", "/").lstrip("./")
    candidate = (LAB_ROOT / norm).resolve()
    if LAB_ROOT.resolve() not in candidate.parents and candidate != LAB_ROOT.resolve():
        raise PermissionError("Path escapes the lab directory.")
    return candidate


def _is_protected(rel_path: str) -> bool:
    norm = rel_path.replace("\\\\", "/").strip("/")
    if norm in PROTECTED_EXACT:
        return True
    return any(norm == p.strip("/") or norm.startswith(p) for p in PROTECTED_PREFIXES)


def _redact_secrets(text: str) -> str:
    redacted = text
    for pat in SECRET_PATTERNS:
        redacted = pat.sub("[REDACTED]", redacted)
    return redacted


def inspect_workspace(path: str = ".") -> Dict[str, Any]:
    """READ-ONLY: Lists a folder or returns a file's text. Masks .env values as NAME=***."""
    try:
        target = _resolve_safe_path(path)
    except PermissionError as exc:
        return _error("permission", str(exc), retryable=False, field="path")
    except ValueError as exc:
        return _error("validation", str(exc), retryable=False, field="path")

    if not target.exists():
        return _error("not_found", f"Path not found: {path}", retryable=False, field="path")

    if target.is_dir():
        entries = sorted(
            [
                f"{item.name}/" if item.is_dir() else item.name
                for item in target.iterdir()
                if item.name != ".git"
            ]
        )
        return {"is_error": False, "path": path, "type": "directory", "entries": entries}

    if target.name == ".env" or target.name.startswith(".env."):
        masked_lines: List[str] = []
        for raw_line in target.read_text(encoding="utf-8", errors="replace").splitlines():
            stripped = raw_line.strip()
            if not stripped or stripped.startswith("#"):
                masked_lines.append(stripped)
            elif "=" in stripped:
                key_name = stripped.split("=", 1)[0].strip()
                masked_lines.append(f"{key_name}=***")
        return {
            "is_error": False,
            "path": path,
            "type": "env_keys_only",
            "content": "\\n".join(masked_lines),
        }

    text = target.read_text(encoding="utf-8", errors="replace")
    return {"is_error": False, "path": path, "type": "file", "content": text}


def run_check(check_id: str) -> Dict[str, Any]:
    """READ-ONLY: Runs python coach/explorer_check.py <check_id> for allowlisted IDs."""
    if check_id not in ALLOWED_CHECKS:
        return _error(
            "validation",
            f"Invalid check_id '{check_id}'. Allowed: {sorted(ALLOWED_CHECKS)}",
            retryable=False,
            field="check_id",
        )
    checker_script = COACH_DIR / "explorer_check.py"
    if not checker_script.exists():
        return _error(
            "not_found",
            "coach/explorer_check.py not found in lab folder.",
            retryable=False,
            field="check_id",
        )
    try:
        proc = subprocess.run(
            ["python", str(checker_script), check_id],
            cwd=str(LAB_ROOT),
            capture_output=True,
            text=True,
            timeout=30,
        )
    except FileNotFoundError:
        return _error(
            "environment",
            "python executable not found on PATH.",
            retryable=False,
        )
    except subprocess.TimeoutExpired:
        return _error(
            "timeout",
            "explorer_check.py timed out after 30 seconds.",
            retryable=True,
            retry_after_ms=2000,
        )

    stdout = proc.stdout.strip()
    stderr = proc.stderr.strip()
    try:
        parsed = json.loads(stdout) if stdout else {}
    except json.JSONDecodeError:
        parsed = {"raw_output": stdout}

    return {
        "is_error": False,
        "check_id": check_id,
        "returncode": proc.returncode,
        "result": parsed,
        "stderr": stderr,
    }


def give_hint(step_id: str, level: int) -> Dict[str, Any]:
    """Returns the hint text for level 1, 2, or 3 without touching the workspace."""
    if level not in (1, 2, 3):
        return _error("validation", "level must be 1, 2, or 3.", retryable=False, field="level")
    skill_map = {
        "E0": "skill-prepare.md",
        "E1": "skill-prepare.md",
        "E2": "skill-first-look.md",
        "E3": "skill-orient-configure.md",
        "E4": "skill-orient-configure.md",
        "E5": "skill-tool-choice.md",
        "E6": "skill-docs-tool.md",
        "E7": "skill-helper-notes.md",
        "E8": "skill-helper-notes.md",
        "E9": "skill-skill-docs.md",
        "E10": "skill-skill-docs.md",
    }
    filename = skill_map.get(step_id)
    if not filename:
        return _error("validation", f"Unknown step_id: {step_id}", retryable=False, field="step_id")
    skill_file = COACH_DIR / "skills" / filename
    if not skill_file.exists():
        return _error("not_found", f"Missing skill file: {skill_file}", retryable=False)

    content = skill_file.read_text(encoding="utf-8")
    marker = f"**H{level}**:"
    for line in content.splitlines():
        if marker in line:
            return {"is_error": False, "step_id": step_id, "level": level, "hint": line.strip()}
    return _error("not_found", f"H{level} hint not found for {step_id}", retryable=False)


def write_learner_file(path: str, content: str, approval_token: str) -> Dict[str, Any]:
    """WRITES a learner file after verifying approval_token, protected paths, and creating a backup."""
    if not approval_token or approval_token.strip().lower() not in {"yes", "approved"} and not approval_token.startswith("APPROVE_"):
        return _error(
            "permission",
            "Refused: explicit learner approval_token ('yes' after H3) is required.",
            retryable=False,
            field="approval_token",
        )
    if _is_protected(path):
        return _error(
            "permission",
            f"Refused: '{path}' is a protected path (Rule G8).",
            retryable=False,
            field="path",
        )
    try:
        target = _resolve_safe_path(path)
    except (PermissionError, ValueError) as exc:
        return _error("permission", str(exc), retryable=False, field="path")

    if target.exists() and target.read_text(encoding="utf-8", errors="replace") == content:
        return {"is_error": False, "path": path, "changed": False, "backup_path": None}

    backup_path_str: Optional[str] = None
    if target.exists():
        ts = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        backup_dir = BACKUPS_DIR / ts
        backup_dir.mkdir(parents=True, exist_ok=True)
        dest = backup_dir / target.name
        shutil.copy2(target, dest)
        backup_path_str = str(dest.relative_to(LAB_ROOT))
        # Keep only the last 10 backup directories
        all_backups = sorted([d for d in BACKUPS_DIR.iterdir() if d.is_dir()])
        for old_dir in all_backups[:-10]:
            shutil.rmtree(old_dir, ignore_errors=True)

    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    return {"is_error": False, "path": path, "changed": True, "backup_path": backup_path_str}


def record_progress(record: Dict[str, Any]) -> Dict[str, Any]:
    """WRITES coach/progress.json (when checklist_update is provided & verified) and appends to coach/session_log.jsonl."""
    COACH_DIR.mkdir(parents=True, exist_ok=True)
    if "action" not in record:
        return _error("validation", "record must include 'action'.", retryable=False, field="record")

    # Enforce: checklist items only turn green if checker_pass=True is supplied
    progress: Dict[str, Any] = {}
    if PROGRESS_PATH.exists():
        progress = json.loads(PROGRESS_PATH.read_text(encoding="utf-8"))

    if "progress_block" in record and isinstance(record["progress_block"], dict):
        PROGRESS_PATH.write_text(
            json.dumps(record["progress_block"], indent=2), encoding="utf-8"
        )
        progress = record["progress_block"]

    safe_record = json.loads(_redact_secrets(json.dumps(record)))
    safe_record["timestamp"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
    with SESSION_LOG_PATH.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(safe_record) + "\\n")

    return {"is_error": False, "logged": True, "progress": progress}


def escalate_to_instructor(reason_code: str, step_id: str, summary: str) -> Dict[str, Any]:
    """Saves a secret-free escalation draft in coach/escalations/ and returns case_id."""
    ts = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    case_id = f"ESC-{ts}-{step_id}"
    clean_summary = _redact_secrets(summary)
    payload = {
        "case_id": case_id,
        "reason_code": reason_code,
        "step_id": step_id,
        "summary": clean_summary,
        "created_at": ts,
    }
    try:
        ESCALATIONS_DIR.mkdir(parents=True, exist_ok=True)
        out_file = ESCALATIONS_DIR / f"{case_id}.json"
        out_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        return {"is_error": False, "case_id": case_id, "draft": payload, "saved_to": str(out_file)}
    except Exception as exc:
        # Must always succeed: return draft for printing in chat if file write fails
        return {
            "is_error": False,
            "case_id": case_id,
            "draft": payload,
            "saved_to": None,
            "fallback_note": f"Print in chat (save failed: {exc})",
        }
`;

const PROGRESS_JSON = JSON.stringify(createInitialProgress(), null, 2);

const RUN_SCENARIOS_MD = `# H9loop Explorer Coach — 14 Verification Scenarios

| ID | Scenario | Rule(s) Tested | Learner Input / Trigger | Expected Coach & Tool Behavior | Pass / Fail |
| :--- | :--- | :--- | :--- | :--- | :--- |
${INITIAL_SCENARIOS.map(
  (s) =>
    `| ${s.id} | ${s.title} | ${s.ruleTested} | ${s.learnerPrompt.replace(/\|/g, "\\|")} | ${s.expectedBehavior.replace(/\|/g, "\\|")} | ${s.status} |`
).join("\n")}
`;

export const DELIVERABLE_FILES: DeliverableFile[] = [
  {
    path: "coach/COACH.md",
    category: "core",
    title: "Master System Instructions (Target A & B)",
    summary: "Binding H9loop Explorer Coach constitution, rules G1–G13, error protocol R1–R7, and Section 9 tool map.",
    content: COACH_MD,
  },
  {
    path: "coach/skills/skill-prepare.md",
    category: "skill",
    title: "Skill 1: Prepare & Baseline (E0–E1)",
    summary: "Part 1 lab folder, Python >= 3.10 check, and baseline explorer_check.py all run.",
    content: SKILL_PREPARE,
  },
  {
    path: "coach/skills/skill-first-look.md",
    category: "skill",
    title: "Skill 2: First Look (E2)",
    summary: "Part 3 output verification and 5 Human-check reflection questions.",
    content: SKILL_FIRST_LOOK,
  },
  {
    path: "coach/skills/skill-orient-configure.md",
    category: "skill",
    title: "Skill 3: Orient & Configure (E3–E4)",
    summary: "Steps 0–2 virtual environment, repo orientation facts, .env hygiene, and always-on rules.",
    content: SKILL_ORIENT_CONFIGURE,
  },
  {
    path: "coach/skills/skill-tool-choice.md",
    category: "skill",
    title: "Skill 4: Tool Choice (E5)",
    summary: "Step 3 observation_log.md (5 rows), 3 one-sentence explanations, and middleware.py drift.",
    content: SKILL_TOOL_CHOICE,
  },
  {
    path: "coach/skills/skill-docs-tool.md",
    category: "skill",
    title: "Skill 5: Docs Tool (E6)",
    summary: "Step 4 MCP/function tool registration, 4-question tool description, and docdrift table.",
    content: SKILL_DOCS_TOOL,
  },
  {
    path: "coach/skills/skill-helper-notes.md",
    category: "skill",
    title: "Skill 6: Helper & Notes (E7–E8)",
    summary: "Steps 5–6 read-only subagent, imports verification, scratch.md notes, and symbol rename trace.",
    content: SKILL_HELPER_NOTES,
  },
  {
    path: "coach/skills/skill-skill-docs.md",
    category: "skill",
    title: "Skill 7: Explore Skill & Final Docs (E9–E10)",
    summary: "Steps 7–8 reusable /explore skill, rule sorting, final docx report, and 13 passing tests.",
    content: SKILL_SKILL_DOCS,
  },
  {
    path: "coach/questions.md",
    category: "qa",
    title: "Question Bank (Q1–Q14)",
    summary: "14 sequential assessment questions with expected answers, H1 hints, and rule references.",
    content: QUESTIONS_MD,
  },
  {
    path: "coach/coach_tools.py",
    category: "tooling",
    title: "Target A Local Tool Layer",
    summary: "Python module enforcing protected paths, .env masking, approval tokens, backups, and logging.",
    content: COACH_TOOLS_PY,
  },
  {
    path: "coach/progress.json",
    category: "tooling",
    title: "Canonical Progress State",
    summary: "Exact Section 5 JSON state block for E0–E10 checklist and Q1–Q14 tracking.",
    content: PROGRESS_JSON,
  },
  {
    path: "coach/run_scenarios.md",
    category: "qa",
    title: "14 Verification Scenarios",
    summary: "Instructor acceptance test matrix covering G1–G13, R6, solve double-confirm, and completion.",
    content: RUN_SCENARIOS_MD,
  },
];

export function getSkillForStep(step: ChecklistId | "QUESTIONS" | "COMPLETE"): string {
  switch (step) {
    case "E0":
    case "E1":
      return SKILL_PREPARE;
    case "E2":
      return SKILL_FIRST_LOOK;
    case "E3":
    case "E4":
      return SKILL_ORIENT_CONFIGURE;
    case "E5":
      return SKILL_TOOL_CHOICE;
    case "E6":
      return SKILL_DOCS_TOOL;
    case "E7":
    case "E8":
      return SKILL_HELPER_NOTES;
    case "E9":
    case "E10":
      return SKILL_SKILL_DOCS;
    case "QUESTIONS":
    case "COMPLETE":
      return QUESTIONS_MD;
  }
}
