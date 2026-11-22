"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function AvatarUploader({
  userId,
  initials,
  avatarUrl,
  size = "lg",
}: {
  userId: string;
  initials: string;
  avatarUrl: string | null;
  size?: "lg" | "sm";
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("entityType", "USER");
      fd.append("entityId", userId);
      fd.append("kind", "avatar");
      const res = await fetch("/api/v1/uploads", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Upload failed");

      const patch = await fetch("/api/v1/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: json.data.url }),
      });
      const pjson = await patch.json();
      if (!patch.ok || !pjson.success) throw new Error(pjson.message ?? "Could not save photo");

      toast.success("Profile photo updated");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove(e: React.MouseEvent) {
    e.stopPropagation();
    setRemoving(true);
    const res = await fetch("/api/v1/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatarUrl: null }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success("Profile photo removed");
      router.refresh();
    } else {
      toast.error(json.message ?? "Could not remove photo");
    }
    setRemoving(false);
  }

  const big = size === "lg";
  const box = big ? "h-16 w-16 rounded-2xl text-2xl" : "h-9 w-9 rounded-full text-xs";

  return (
    <span className="relative shrink-0">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        title={avatarUrl ? "Change photo" : "Add photo"}
        className={cn(
          "group relative flex items-center justify-center overflow-hidden font-bold transition-transform",
          big ? "bg-white/15 backdrop-blur" : "bg-gradient-to-br from-[#d92331] to-[#8f0d15] text-white",
          box
        )}
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="Profile photo" className="h-full w-full object-cover" />
        ) : (
          initials
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
          {busy ? <Loader2 className={cn("animate-spin text-white", big ? "h-5 w-5" : "h-3.5 w-3.5")} /> : <Camera className={cn("text-white", big ? "h-5 w-5" : "h-3.5 w-3.5")} />}
        </span>
      </button>
      {avatarUrl && (
        <button
          type="button"
          onClick={remove}
          disabled={removing}
          title="Remove photo"
          aria-label="Remove photo"
          className={cn(
            "absolute flex items-center justify-center rounded-full border-2 border-white bg-neutral-800 text-white shadow transition-colors hover:bg-[#c01420]",
            big ? "-right-1.5 -top-1.5 h-6 w-6" : "-right-1 -top-1 h-4.5 w-4.5"
          )}
        >
          {removing ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className={big ? "h-3 w-3" : "h-2.5 w-2.5"} />}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => upload(e.target.files?.[0])}
      />
    </span>
  );
}
