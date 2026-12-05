import { supabase } from "@/lib/supabase";

type Person = { name: string; goal?: string };

export async function POST(request: Request) {
  const body = await request.json();
  const { title, startDate, meetDate, timezone } = body;
  const me: Person = body.me;
  const them: Person = body.them;

  if (!title || !startDate || !meetDate || !timezone || !me?.name || !them?.name) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }
  if (meetDate < startDate) {
    return Response.json({ error: "Meet date is before start date" }, { status: 400 });
  }

  const { data: calendar, error } = await supabase
    .from("calendars")
    .insert({ title, start_date: startDate, meet_date: meetDate, timezone })
    .select("id")
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const { data: people, error: peopleError } = await supabase
    .from("people")
    .insert([
      { calendar_id: calendar.id, name: me.name, goal: me.goal || null },
      { calendar_id: calendar.id, name: them.name, goal: them.goal || null },
    ])
    .select("id, name");
  if (peopleError) return Response.json({ error: peopleError.message }, { status: 500 });

  const myId = people.find((p) => p.name === me.name)?.id ?? people[0].id;
  const theirId = people.find((p) => p.id !== myId)!.id;
  const origin = new URL(request.url).origin;

  return Response.json({ myLink: `${origin}/c/${myId}`, theirLink: `${origin}/c/${theirId}` });
}
