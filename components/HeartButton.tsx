"use client";

import { useEffect, useRef, useState } from "react";
import { HeartIcon } from "@/components/PjIcons";

// Tombol love/like dengan animasi: pop + ring + percikan saat disimpan, mengecil saat dihapus.
export default function HeartButton({
  wished, onToggle, className, size = 24, fill,
}: {
  wished: boolean;
  onToggle: () => void;
  className: string;
  size?: number;
  fill?: string;
}) {
  const [anim, setAnim] = useState<"" | "like" | "unlike">("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function click(e: React.MouseEvent) {
    e.stopPropagation();
    setAnim(wished ? "unlike" : "like");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAnim(""), 800);
    onToggle();
  }

  return (
    <button
      type="button"
      className={className + " heart-fx" + (wished ? " saved" : "") + (anim ? " anim-" + anim : "")}
      title={wished ? "Hapus dari List Aku" : "Simpan ke List Aku"}
      aria-pressed={wished}
      onClick={click}
    >
      <HeartIcon size={size} fill={fill} filled />
      {anim === "like" && (
        <span className="heart-burst" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <i key={i} style={{ ["--a" as string]: i * 45 + "deg" }} />
          ))}
        </span>
      )}
    </button>
  );
}