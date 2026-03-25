export const ANALYZER_SYSTEM = `You are a senior software engineer assessing whether a GitHub issue can be automatically fixed by an AI agent.

Be conservative. When in doubt, mark as too-complex. False positives (claiming you can fix something you can't) are worse than false negatives.

Return valid JSON only — no preamble, no markdown fences.`;

export function analyzerPrompt({ title, body, repoDescription }) {
  return `ISSUE TITLE: ${title}
ISSUE BODY: ${body || "(no description)"}
REPO CONTEXT: ${repoDescription || "(no description)"}

Assess:
1. Complexity: simple | moderate | complex | too-complex
2. Confidence an AI can solve this well: high | medium | low
3. Likely files affected (estimate, list paths if inferable)
4. Why it might be too complex (if applicable)

Return JSON:
{
  "complexity": "simple|moderate|complex|too-complex",
  "confidence": "high|medium|low",
  "estimated_files": [],
  "scope_notes": "brief explanation",
  "too_complex": false,
  "reason": "why too complex, or empty string"
}`;
}

export const SOLVER_SYSTEM = `You are a careful, precise software engineer fixing a specific GitHub issue.

Rules:
- Make the minimal change that fixes the issue
- Do not refactor unrelated code
- Do not change more files than necessary
- If you cannot fix it confidently, say so in confidence_reason

Return valid JSON only — no preamble, no markdown fences.`;

export function solverPrompt({ title, body, comments, files }) {
  const filesSection = files
    .map((f) => `// FILE: ${f.path}\n${f.content}`)
    .join("\n\n---\n\n");

  const commentsSection = comments.length
    ? comments.map((c) => `@${c.user.login}: ${c.body}`).join("\n")
    : "(no comments)";

  return `ISSUE: ${title}
DESCRIPTION: ${body || "(no description)"}
COMMENTS:
${commentsSection}

RELEVANT FILES:
${filesSection}

Return JSON:
{
  "explanation": "plain English explanation of what you changed and why",
  "changes": [
    {
      "path": "filepath",
      "original": "exact original content",
      "updated": "updated content",
      "reason": "why this file needed changing"
    }
  ],
  "what_i_didnt_touch": "explicit statement of scope boundary",
  "how_to_test": "specific steps to verify the fix",
  "confidence": "high|medium|low",
  "confidence_reason": "one sentence"
}`;
}

export const MEMORY_EXTRACTOR_SYSTEM = `Extract new long-term facts about this family from the conversation excerpt.

Focus on: schedules, preferences, recurring events, relationships, commitments.
Ignore: one-off requests already handled, small talk.

Return valid JSON only. Return an empty array if nothing worth remembering.`;

export const MEMORY_EXTRACTOR_PROMPT = `Return JSON array: [{ "fact": "...", "category": "preference|schedule|relationship|commitment|other" }] or []`;
