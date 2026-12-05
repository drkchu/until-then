import { media, supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  const form = await request.formData();
  const personId = String(form.get("personId") ?? "");
  const line = String(form.get("line") ?? "").trim();
  const photo = form.get("photo");

  if (!personId || !line || !(photo instanceof File)) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }

  const { data: from } = await supabase.from("people").select("id, calendar_id").eq("id", personId).single();
  if (!from) return Response.json({ error: "Not found" }, { status: 404 });

  const { data: to } = await supabase
    .from("people")
    .select("id")
    .eq("calendar_id", from.calendar_id)
    .neq("id", personId)
    .single();
  if (!to) return Response.json({ error: "No recipient" }, { status: 400 });

  const doorId = crypto.randomUUID();
  const photoPath = `photos/${doorId}.jpg`;
  const { error: uploadError } = await media.upload(photoPath, photo, { contentType: "image/jpeg" });
  if (uploadError) return Response.json({ error: uploadError.message }, { status: 500 });

  const { error } = await supabase.from("doors").insert({
    id: doorId,
    calendar_id: from.calendar_id,
    from_person_id: from.id,
    to_person_id: to.id,
    line,
    photo_path: photoPath,
  });
  if (error) {
    await media.remove([photoPath]);
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ doorId });
}
