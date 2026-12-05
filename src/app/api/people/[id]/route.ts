import { daysBetween, today } from "@/lib/dates";
import { mediaUrl, supabase } from "@/lib/supabase";

type Calendar = { title: string; meet_date: string; timezone: string };

export async function GET(_request: Request, ctx: RouteContext<"/api/people/[id]">) {
  const { id } = await ctx.params;

  const { data: me } = await supabase
    .from("people")
    .select("id, name, goal, calendar_id, calendars(title, meet_date, timezone)")
    .eq("id", id)
    .single();
  if (!me) return Response.json({ error: "Not found" }, { status: 404 });
  const calendar = me.calendars as unknown as Calendar;

  const { data: partner } = await supabase
    .from("people")
    .select("id, name, goal")
    .eq("calendar_id", me.calendar_id)
    .neq("id", id)
    .single();
  if (!partner) return Response.json({ error: "No partner" }, { status: 500 });

  const [{ data: checkins }, { data: doors }, { data: sent }] = await Promise.all([
    supabase.from("checkins").select("person_id, day").in("person_id", [me.id, partner.id]),
    supabase
      .from("doors")
      .select("id, line, status, image_path, video_path, created_at")
      .eq("to_person_id", me.id)
      .order("created_at"),
    supabase
      .from("doors")
      .select("id, status, line, image_path, video_path")
      .eq("from_person_id", me.id)
      .order("created_at"),
  ]);

  const now = today(calendar.timezone);
  const myCheckins = (checkins ?? []).filter((c) => c.person_id === me.id);
  const partnerCheckins = (checkins ?? []).filter((c) => c.person_id === partner.id);
  const checkedInToday = myCheckins.some((c) => c.day === now);
  const opened = myCheckins.length;

  // Door N opens with check-in N. Contents stay secret until then.
  const tiles = (doors ?? []).map((d, i) => {
    const number = i + 1;
    if (number > opened) {
      const isNext = number === opened + 1 && !checkedInToday;
      return { id: d.id, number, state: isNext ? "next" : "locked", sentAt: d.created_at };
    }
    return {
      id: d.id,
      number,
      state: d.status === "rendering" ? "rendering" : "open",
      line: d.line,
      imageUrl: mediaUrl(d.image_path) ?? undefined,
      videoUrl: mediaUrl(d.video_path) ?? undefined,
      fromName: partner.name,
      sentAt: d.created_at,
    };
  });

  return Response.json({
    calendar: {
      title: calendar.title,
      meetDate: calendar.meet_date,
      daysLeft: Math.max(0, daysBetween(now, calendar.meet_date)),
      bigEventOpen: now >= calendar.meet_date,
    },
    me: { name: me.name, goal: me.goal, checkedInToday, doorsOpened: Math.min(opened, tiles.length) },
    partner: {
      name: partner.name,
      goal: partner.goal,
      checkedInToday: partnerCheckins.some((c) => c.day === now),
      checkins: partnerCheckins.length,
    },
    doors: tiles,
    // Doors I sent: the sender may always see their own scene.
    sent: (sent ?? []).map((d) => ({
      id: d.id,
      status: d.status,
      line: d.line,
      imageUrl: mediaUrl(d.image_path) ?? undefined,
      videoUrl: mediaUrl(d.video_path) ?? undefined,
    })),
  });
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/people/[id]">) {
  const { id } = await ctx.params;
  const goal = String((await request.json()).goal ?? "").trim();
  if (!goal) return Response.json({ error: "Goal is empty" }, { status: 400 });

  const { data, error } = await supabase.from("people").update({ goal }).eq("id", id).select("id");
  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!data.length) return Response.json({ error: "Not found" }, { status: 404 });

  return Response.json({ goal });
}
