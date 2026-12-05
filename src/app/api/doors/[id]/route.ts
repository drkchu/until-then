import { mediaUrl, supabase } from "@/lib/supabase";

export async function GET(_request: Request, ctx: RouteContext<"/api/doors/[id]">) {
  const { id } = await ctx.params;
  const { data: door } = await supabase
    .from("doors")
    .select("id, day, line, status, image_path, video_path")
    .eq("id", id)
    .single();
  if (!door) return Response.json({ error: "Not found" }, { status: 404 });

  return Response.json({
    id: door.id,
    day: door.day,
    line: door.line,
    status: door.status,
    imageUrl: mediaUrl(door.image_path),
    videoUrl: mediaUrl(door.video_path),
  });
}
