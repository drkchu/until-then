import { isWorker, media, supabase } from "@/lib/supabase";

async function store(sourceUrl: string, path: string, contentType: string) {
  const res = await fetch(sourceUrl);
  if (!res.ok) throw new Error(`Download failed (${res.status}): ${sourceUrl}`);
  const { error } = await media.upload(path, await res.arrayBuffer(), { contentType, upsert: true });
  if (error) throw new Error(error.message);
  return path;
}

export async function POST(request: Request, ctx: RouteContext<"/api/worker/doors/[id]/scene">) {
  if (!isWorker(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const { imageUrl, videoUrl, failed } = await request.json();

  if (failed) {
    await supabase.from("doors").update({ status: "failed" }).eq("id", id);
    return Response.json({ status: "failed" });
  }
  if (!imageUrl && !videoUrl) {
    return Response.json({ error: "Send imageUrl, videoUrl or failed" }, { status: 400 });
  }

  const update: Record<string, string> = { status: "ready" };
  try {
    if (imageUrl) update.image_path = await store(imageUrl, `scenes/${id}.png`, "image/png");
    if (videoUrl) update.video_path = await store(videoUrl, `memories/${id}.mp4`, "video/mp4");
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }

  const { error } = await supabase.from("doors").update(update).eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ status: "ready" });
}
