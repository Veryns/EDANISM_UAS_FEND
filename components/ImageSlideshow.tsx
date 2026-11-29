"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { imageList } from "@/lib/home";

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true" style={{ display: "block", width: "1.1em", height: "1.1em" }}>
      <path d={dir === "left" ? "M12.5 4.5L7 10l5.5 5.5" : "M7.5 4.5L13 10l-5.5 5.5"} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


function Lightbox({ images, start, alt, onClose }: { images: string[]; start: number; alt: string; onClose: () => void }) {
  const [i, setI] = useState(start);
  const n = images.length;
  const step = (d: number) => setI((c) => (c + d + n) % n);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      else if (e.key === "ArrowLeft" && n > 1) { e.stopPropagation(); step(-1); }
      else if (e.key === "ArrowRight" && n > 1) { e.stopPropagation(); step(1); }
    };
    // capture phase so Escape closes only the lightbox, not the modal behind it
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, onClose]);

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <button className="lightbox-close" type="button" aria-label="Tutup" onClick={onClose}>×</button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lightbox-img" src={images[i]} alt={alt} onClick={(e) => e.stopPropagation()} />
      {n > 1 && (
        <>
          <button className="lightbox-arrow lightbox-prev" type="button" aria-label="Gambar sebelumnya" onClick={(e) => { e.stopPropagation(); step(-1); }}><Chevron dir="left" /></button>
          <button className="lightbox-arrow lightbox-next" type="button" aria-label="Gambar berikutnya" onClick={(e) => { e.stopPropagation(); step(1); }}><Chevron dir="right" /></button>
          <span className="lightbox-counter">{i + 1} / {n}</span>
        </>
      )}
    </div>,
    document.body
  );
}

export default function ImageSlideshow({ value, alt, zoomable = false }: { value: unknown; alt: string; zoomable?: boolean }) {
  const images = imageList(value);
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  if (!images.length) return null;
  const cur = i < images.length ? i : 0;

  function go(d: number, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setI((cur + d + images.length) % images.length);
  }

  return (
    <div className={"image-slideshow" + (zoomable ? " zoomable" : "")}>
      {images.map((url, idx) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={url + idx}
          className={"image-slide" + (idx === cur ? " active" : "")}
          src={url}
          alt={alt}
          aria-hidden={idx !== cur}
          onClick={zoomable ? (e) => { e.stopPropagation(); setZoom(true); } : undefined}
        />
      ))}
      {images.length > 1 && (
        <>
          <button className="image-slide-arrow image-slide-prev" type="button" aria-label="Gambar sebelumnya" onClick={(e) => go(-1, e)}><Chevron dir="left" /></button>
          <button className="image-slide-arrow image-slide-next" type="button" aria-label="Gambar berikutnya" onClick={(e) => go(1, e)}><Chevron dir="right" /></button>
          <span className="image-slide-counter" aria-live="polite">{cur + 1} / {images.length}</span>
        </>
      )}
      {zoomable && (
        <button className="image-slide-zoom" type="button" aria-label="Lihat gambar penuh" onClick={(e) => { e.stopPropagation(); setZoom(true); }}>⤢</button>
      )}
      {zoom && <Lightbox images={images} start={cur} alt={alt} onClose={() => setZoom(false)} />}
    </div>
  );
}

export function CardMedia({ value, alt }: { value: unknown; alt: string }) {
  if (!imageList(value).length) return null;
  return (
    <div className="card-media has-slideshow">
      <ImageSlideshow value={value} alt={alt} />
    </div>
  );
}