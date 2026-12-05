import { addDays, today } from "@/lib/dates";
import { media, supabase } from "@/lib/supabase";

type Calendar = { start_date: string; meet_date: string; timezone: string };

// Earliest day from today (or start_date) to meet_date with no door for this recipient.
async function nextFreeDay(toPersonId: string, calendar: Calendar): Promise<string | null> {
  const { data } = await supabase.from("doors").select("day").eq("to_person_id", toPersonId);
  const taken = new Set((data ?? []).map((d) => d.day));
  const now = today(calendar.timezone);
  let day = now > calendar.start_date ? now : calendar.start_date;
  for (; day <= calendar.meet_date; day = addDays(day, 1)) {
    if (!taken.has(day)) return day;
  }
  return null;
}

export async function POST(request: Request) {
  const form = await request.formData();
  const personId = String(form.get("personId") ?? "");
  const line = String(form.get("line") ?? "").trim();
  const photo = form.get("photo");

  if (!personId || !line || !(photo instanceof File)) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }

  const { data: from } = await supabase
    .from("people")
    .select("id, calendar_id, calendars(start_date, meet_date, timezone)")
    .eq("id", personId)
    .single();
  if (!from) return Response.json({ error: "Not found" }, { status: 404 });
  const calendar = from.calendars as unknown as Calendar;

  const { data: to } = await supabase
    .from("people")
    .select("id")
    .eq("calendar_id", from.calendar_id)
    .neq("id", personId)
    .single();
  if (!to) return Response.json({ error: "No recipient" }, { status: 400 });

  if (!(await nextFreeDay(to.id, calendar))) {
    return Response.json({ error: "calendar is full" }, { status: 409 });
  }

  const doorId = crypto.randomUUID();
  const photoPath = `photos/${doorId}.jpg`;
  const { error: uploadError } = await media.upload(photoPath, photo, { contentType: "image/jpeg" });
  if (uploadError) return Response.json({ error: uploadError.message }, { status: 500 });

  // Retry if another upload takes the same day first (unique to_person_id + day).
  for (let attempt = 0; attempt < 3; attempt++) {
    const day = await nextFreeDay(to.id, calendar);
    if (!day) break;

    const { error } = await supabase.from("doors").insert({
      id: doorId,
      calendar_id: from.calendar_id,
      day,
      from_person_id: from.id,
      to_person_id: to.id,
      line,
      photo_path: photoPath,
    });
    if (!error) return Response.json({ doorId, day });
    if (error.code !== "23505") {
      await media.remove([photoPath]);
      return Response.json({ error: error.message }, { status: 500 });
    }
  }

  await media.remove([photoPath]);
  return Response.json({ error: "calendar is full" }, { status: 409 });
}
