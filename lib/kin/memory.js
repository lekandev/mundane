import { completeJSON } from "@/lib/ai";
import { createServiceClient } from "@/lib/supabase/server";
import { MEMORY_EXTRACTION_SYSTEM, MEMORY_EXTRACTION_PROMPT } from "./prompts";

/**
 * Load all memories for a family.
 */
export async function loadMemories(familyId) {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("kin_memories")
    .select("fact, category, created_at")
    .eq("family_id", familyId)
    .order("created_at", { ascending: false })
    .limit(60);
  return data ?? [];
}

/**
 * After a Kin exchange, extract and persist any new long-term facts.
 */
export async function extractAndSaveMemories(familyId, userMessage, kinResponse) {
  const context = `User: ${userMessage}\nKin: ${kinResponse}`;

  let facts;
  try {
    facts = await completeJSON(
      MEMORY_EXTRACTION_SYSTEM,
      `${context}\n\n${MEMORY_EXTRACTION_PROMPT}`,
      { temperature: 0.1, maxTokens: 512 }
    );
  } catch {
    return; // Non-critical — don't crash the request
  }

  if (!Array.isArray(facts) || !facts.length) return;

  const supabase = createServiceClient();
  await supabase.from("kin_memories").insert(
    facts
      .filter((f) => f?.fact)
      .map((f) => ({ family_id: familyId, fact: f.fact, category: f.category ?? "other" }))
  );
}
