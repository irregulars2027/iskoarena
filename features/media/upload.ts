import { supabase } from "@/lib/supabase/client";
import { MEDIA_BUCKET } from "./types";

/** Uploads one file to the public media bucket under a unique name. */
export async function uploadMedia(file: File, folder = "") {
  const ext = file.name.split(".").pop() ?? "bin";
  const fileName = `${folder}${crypto.randomUUID()}.${ext}`;
  const bucket = supabase.storage.from(MEDIA_BUCKET);
  const { error } = await bucket.upload(fileName, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return { url: bucket.getPublicUrl(fileName).data.publicUrl, fileName };
}

export async function removeUploads(fileNames: string[]) {
  if (fileNames.length) await supabase.storage.from(MEDIA_BUCKET).remove(fileNames);
}
