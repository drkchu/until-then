import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  const { title, meetDate, timezone, me, them } = await request.json();

  if (!title || !meetDate || !timezone || !me?.name || !them?.name) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }

  const { data: calendar, error } = await supabase
    .from("calendars")
    .insert({ title, meet_date: meetDate, timezone })
    .select("id")
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const { data: mine, error: meError } = await supabase
    .from("people")
    .insert({ calendar_id: calendar.id, name: me.name, goal: me.goal || null })
    .select("id")
    .single();
  const { data: theirs, error: themError } = await supabase
    .from("people")
    .insert({ calendar_id: calendar.id, name: them.name })
    .select("id")
    .single();
  if (meError || themError) {
    return Response.json({ error: (meError ?? themError)!.message }, { status: 500 });
  }

  const origin = new URL(request.url).origin;
  return Response.json({ myLink: `${origin}/c/${mine.id}`, theirLink: `${origin}/c/${theirs!.id}` });
}
