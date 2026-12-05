import { isWorker, mediaUrl, supabase } from "@/lib/supabase";

export async function GET(request: Request) {
  if (!isWorker(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("doors")
    .select("id, line, photo_path")
    .eq("status", "rendering")
    .order("created_at");
  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json(data.map((d) => ({ id: d.id, line: d.line, photoUrl: mediaUrl(d.photo_path) })));
}
