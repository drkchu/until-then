import { addDays, today } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  const { personId, note } = await request.json();
  if (!personId || !String(note ?? "").trim()) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }

  const { data: me } = await supabase
    .from("people")
    .select("id, calendars(timezone)")
    .eq("id", personId)
    .single();
  if (!me) return Response.json({ error: "Not found" }, { status: 404 });
  const { timezone } = me.calendars as unknown as { timezone: string };

  // No daily limit. If the database still has the old one-per-day constraint
  // (supabase/migrate-no-daily-limit.sql not run), file extra check-ins on earlier free days.
  let day = today(timezone);
  for (let attempt = 0; ; attempt++) {
    const { error } = await supabase.from("checkins").insert({ person_id: me.id, day, note: String(note).trim() });
    if (!error) break;
    if (error.code !== "23505" || attempt > 60) {
      return Response.json({ error: error.message }, { status: 500 });
    }
    day = addDays(day, -1);
  }

  // The door this check-in opened: door N for check-in N, if the partner has made it yet.
  const { count } = await supabase
    .from("checkins")
    .select("id", { count: "exact", head: true })
    .eq("person_id", me.id);
  const { data: door } = await supabase
    .from("doors")
    .select("id")
    .eq("to_person_id", me.id)
    .order("created_at")
    .range((count ?? 1) - 1, (count ?? 1) - 1)
    .maybeSingle();

  return Response.json({ openedDoorId: door?.id ?? null });
}
