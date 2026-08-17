"use client";

import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { uploadHallPhoto } from "@/lib/firestore";

export function HallPhotoForm({
  mssv,
  onUploaded,
}: {
  mssv: string;
  onUploaded: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onPick(next: File | null) {
    setError(null);
    setFile(next);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(next ? URL.createObjectURL(next) : null);
  }

  async function onSubmit() {
    if (!file) {
      setError("Hãy chụp hoặc chọn ảnh hội trường.");
      return;
    }
    setLoading(true);
    try {
      await uploadHallPhoto(mssv, file);
      onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload thất bại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Panel>
      <h2 className="font-display text-lg text-accent">Chụp ảnh hội trường</h2>
      <p className="mt-1 text-sm text-accent/70">
        Upload ảnh check-in tại hội trường để nhận mã đổi quà.
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-4 flex min-h-40 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-accent/40 bg-primary-soft/60"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Preview" className="h-48 w-full object-cover" />
        ) : (
          <>
            <Camera className="text-accent" />
            <span className="mt-2 text-sm">Chụp / chọn ảnh</span>
          </>
        )}
      </button>
      {error && <p className="mt-3 text-sm text-secondary-deep">{error}</p>}
      <Button className="mt-4" onClick={onSubmit} disabled={loading}>
        {loading ? "Đang tải lên..." : "Gửi ảnh & nhận mã quà"}
      </Button>
    </Panel>
  );
}
