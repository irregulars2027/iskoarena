"use client";

// Uploads to the public `avatars` bucket as soon as a file is picked. Needs a
// storage policy that lets admins write under players/.

import { useRef, useState, type ChangeEvent } from "react";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { readableError } from "@/lib/password";
import { RemoteImage, initials } from "@/components/dashboard/RemoteImage";
import { btn } from "@/components/dashboard/PageKit";

const BUCKET = "avatars";

export function PlayerPhotoUploader({ currentUrl, playerName, accentColor, onUploaded }: {
  currentUrl: string | null;
  playerName: string;
  accentColor: string;
  onUploaded: (url: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Pick an image file.");
    if (file.size > 5 * 1024 * 1024) return void toast.error("Photo must be under 5 MB.");

    setUploading(true);
    try {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `players/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
      if (error) throw error;
      onUploaded(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    } catch (error) {
      toast.error(`Upload failed: ${readableError(error)}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-white/10 bg-black">
        <RemoteImage
          src={currentUrl}
          alt=""
          className="size-full object-cover"
          fallback={<span className="font-bebas text-3xl italic" style={{ color: accentColor }}>{initials(playerName) || "?"}</span>}
        />
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
            <Loader2 className="size-5 animate-spin text-white" />
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={uploading} onClick={() => input.current?.click()} className={btn.ghost}>
          <Camera className="size-4" /> {currentUrl ? "Change photo" : "Upload photo"}
        </button>
        {currentUrl && (
          <button type="button" disabled={uploading} onClick={() => onUploaded(null)} className={btn.ghost}>Remove</button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" aria-label="Player photo" className="hidden" onChange={handleFile} />
    </div>
  );
}
