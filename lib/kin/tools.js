import { createServiceClient } from "@/lib/supabase/server";

/**
 * All Kin tool implementations.
 * Each receives the tool input and the familyId, returns a string response.
 */

export async function add_to_list({ list_name, item }, familyId) {
  const supabase = createServiceClient();

  // Find or create list
  let { data: list } = await supabase
    .from("kin_lists")
    .select("id")
    .eq("family_id", familyId)
    .ilike("name", list_name)
    .single();

  if (!list) {
    const { data } = await supabase
      .from("kin_lists")
      .insert({ family_id: familyId, name: list_name })
      .select()
      .single();
    list = data;
  }

  await supabase.from("kin_list_items").insert({
    list_id: list.id,
    content: item,
  });

  return `Added "${item}" to the ${list_name} list.`;
}

export async function get_list({ list_name }, familyId) {
  const supabase = createServiceClient();

  const { data: list } = await supabase
    .from("kin_lists")
    .select("id, name, kin_list_items(content, checked)")
    .eq("family_id", familyId)
    .ilike("name", list_name)
    .single();

  if (!list) return `No list named "${list_name}" found.`;

  const unchecked = list.kin_list_items.filter((i) => !i.checked);
  const checked   = list.kin_list_items.filter((i) => i.checked);

  const lines = unchecked.map((i) => `• ${i.content}`);
  if (checked.length) lines.push(`(${checked.length} checked off)`);

  return `${list.name}:\n${lines.join("\n") || "Empty."}`;
}

export async function check_off_item({ list_name, item }, familyId) {
  const supabase = createServiceClient();

  const { data: list } = await supabase
    .from("kin_lists")
    .select("id")
    .eq("family_id", familyId)
    .ilike("name", list_name)
    .single();

  if (!list) return `List "${list_name}" not found.`;

  const { data: items } = await supabase
    .from("kin_list_items")
    .select("id, content")
    .eq("list_id", list.id)
    .eq("checked", false);

  const match = items?.find((i) => i.content.toLowerCase().includes(item.toLowerCase()));
  if (!match) return `Couldn't find "${item}" in the ${list_name} list.`;

  await supabase.from("kin_list_items").update({ checked: true }).eq("id", match.id);
  return `Checked off "${match.content}" from the ${list_name} list.`;
}

export async function get_calendar_events({ days_ahead = 7 }, familyId) {
  const supabase = createServiceClient();
  const today    = new Date().toISOString().split("T")[0];
  const future   = new Date(Date.now() + days_ahead * 86400000).toISOString().split("T")[0];

  const { data: events } = await supabase
    .from("kin_calendar_events")
    .select("*, member:kin_members(name)")
    .eq("family_id", familyId)
    .gte("event_date", today)
    .lte("event_date", future)
    .order("event_date")
    .order("event_time");

  if (!events?.length) return `No events in the next ${days_ahead} days.`;

  return events
    .map((e) => `${e.event_date} ${e.event_time ?? ""}: ${e.title} (${e.member?.name ?? "anyone"})`)
    .join("\n");
}

export async function create_calendar_event({ title, date, time, member }, familyId) {
  const supabase = createServiceClient();

  let memberId = null;
  if (member) {
    const { data: m } = await supabase
      .from("kin_members")
      .select("id")
      .eq("family_id", familyId)
      .ilike("name", member)
      .single();
    memberId = m?.id ?? null;
  }

  await supabase.from("kin_calendar_events").insert({
    family_id:  familyId,
    member_id:  memberId,
    title,
    event_date: date,
    event_time: time ?? null,
  });

  return `Added "${title}" to the calendar on ${date}${time ? ` at ${time}` : ""}.`;
}

export async function log_expense({ description, amount, currency = "USD", paid_by, split_between }, familyId) {
  const supabase = createServiceClient();

  const { data: payer } = await supabase
    .from("kin_members")
    .select("id")
    .eq("family_id", familyId)
    .ilike("name", paid_by)
    .single();

  // Resolve split_between names to IDs
  const splitIds = [];
  for (const name of split_between) {
    const { data: m } = await supabase
      .from("kin_members")
      .select("id")
      .eq("family_id", familyId)
      .ilike("name", name)
      .single();
    if (m) splitIds.push(m.id);
  }

  await supabase.from("kin_expenses").insert({
    family_id:     familyId,
    description,
    amount,
    currency,
    paid_by:       payer?.id ?? null,
    split_between: splitIds,
  });

  const perPerson = (amount / (splitIds.length || 1)).toFixed(2);
  return `Logged $${amount} for "${description}" paid by ${paid_by}. Each person owes $${perPerson}.`;
}

export async function get_expenses({ settled = false }, familyId) {
  const supabase = createServiceClient();

  const { data: expenses } = await supabase
    .from("kin_expenses")
    .select("*, payer:kin_members!paid_by(name)")
    .eq("family_id", familyId)
    .eq("settled", settled)
    .order("created_at", { ascending: false })
    .limit(10);

  if (!expenses?.length) return settled ? "No settled expenses." : "No outstanding expenses.";

  return expenses
    .map((e) => `• $${e.amount} — ${e.description} (paid by ${e.payer?.name ?? "unknown"})`)
    .join("\n");
}

export async function settle_expense({ expense_id }, familyId) {
  const supabase = createServiceClient();
  await supabase
    .from("kin_expenses")
    .update({ settled: true, settled_at: new Date().toISOString() })
    .eq("id", expense_id)
    .eq("family_id", familyId);
  return "Expense settled.";
}

export async function save_memory({ fact, category }, familyId) {
  const supabase = createServiceClient();
  await supabase.from("kin_memories").insert({ family_id: familyId, fact, category });
  return `Noted: ${fact}`;
}

export async function send_reminder({ message, time }, familyId) {
  // Reminder scheduling would integrate with a cron/queue service
  // For MVP, just acknowledge
  return `I'll remind you about "${message}" at ${time}.`;
}

/** Map tool name string → implementation function */
export const TOOL_MAP = {
  add_to_list,
  get_list,
  check_off_item,
  get_calendar_events,
  create_calendar_event,
  log_expense,
  get_expenses,
  settle_expense,
  save_memory,
  send_reminder,
};
