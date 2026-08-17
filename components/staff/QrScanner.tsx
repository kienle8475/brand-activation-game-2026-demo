"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { playSuccessSound, vibrateSuccess } from "@/lib/feedback";
import { checkInPlayer } from "@/lib/firestore";
import { parseQrPayload } from "@/lib/mappers";
import type { CheckinRecord } from "@/lib/types";

async function stopScanner(scanner: Html5Qrcode) {
  try {
    const state = scanner.getState();
    if (
      state === Html5QrcodeScannerState.SCANNING ||
      state === Html5QrcodeScannerState.PAUSED
    ) {
      await scanner.stop();
    }
  } catch {
    // Scanner never finished starting (Strict Mode / unmount).
  }
  try {
    scanner.clear();
  } catch {
    // Element already gone.
  }
}

export function QrScanner({
  boothId,
  onHistory,
}: {
  boothId: number;
  onHistory: (row: CheckinRecord) => void;
}) {
  const [message, setMessage] = useState<{
    type: "success" | "warn" | "error";
    text: string;
  } | null>(null);
  const busyRef = useRef(false);
  const boothIdRef = useRef(boothId);
  const onHistoryRef = useRef(onHistory);
  const readerRef = useRef<HTMLDivElement>(null);

  boothIdRef.current = boothId;
  onHistoryRef.current = onHistory;

  useEffect(() => {
    const el = readerRef.current;
    if (!el) return;

    const scanner = new Html5Qrcode(el.id);
    let cancelled = false;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 8, qrbox: { width: 240, height: 240 } },
        async (decoded) => {
          if (busyRef.current || cancelled) return;
          busyRef.current = true;
          const currentBooth = boothIdRef.current;
          try {
            const mssv = parseQrPayload(decoded);
            if (!mssv) {
              setMessage({ type: "error", text: "QR không hợp lệ." });
              return;
            }
            const result = await checkInPlayer(mssv, currentBooth);
            if (result.kind === "missing") {
              setMessage({ type: "error", text: `Không tìm thấy HSSV ${mssv}.` });
            } else if (result.kind === "already") {
              setMessage({
                type: "warn",
                text: `${result.player.name} đã check-in booth ${currentBooth}.`,
              });
            } else {
              playSuccessSound();
              vibrateSuccess();
              setMessage({
                type: "success",
                text: `${result.player.name} hoàn thành booth ${currentBooth} (${result.count}/9).`,
              });
              onHistoryRef.current({
                id: `${mssv}-${currentBooth}-${Date.now()}`,
                mssv,
                boothId: currentBooth,
                playerName: result.player.name,
                scannedAtMs: Date.now(),
              });
            }
          } catch (err) {
            setMessage({
              type: "error",
              text: err instanceof Error ? err.message : "Check-in thất bại.",
            });
          } finally {
            window.setTimeout(() => {
              busyRef.current = false;
            }, 1600);
          }
        },
        () => undefined,
      )
      .then(() => {
        if (cancelled) {
          return stopScanner(scanner);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMessage({
            type: "error",
            text: "Không mở được camera. Hãy cấp quyền camera cho trình duyệt.",
          });
        }
      });

    return () => {
      cancelled = true;
      void stopScanner(scanner);
    };
  }, []);

  return (
    <div>
      <div
        id="staff-qr-reader"
        ref={readerRef}
        className="min-h-[280px] overflow-hidden rounded-3xl border-4 border-accent bg-black"
      />
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-4 flex items-start gap-2 rounded-2xl px-4 py-3 text-sm ${
              message.type === "success"
                ? "bg-primary text-accent"
                : message.type === "warn"
                  ? "bg-primary-soft text-accent"
                  : "bg-secondary text-primary-soft"
            }`}
          >
            {message.type === "success" ? <CheckCircle2 size={18} /> : <CircleAlert size={18} />}
            <span>{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <Button
        variant="ghost"
        className="mt-4"
        onClick={() => setMessage(null)}
        type="button"
      >
        Xóa thông báo
      </Button>
    </div>
  );
}
