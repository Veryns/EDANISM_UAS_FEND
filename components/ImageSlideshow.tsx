"use client";

import { useState } from "react";
import { imageList } from "@/lib/home";

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true" style={{ display: "block", width: "1.1em", height: "1.1em" }}>
      <path d={dir === "left" ? "M12.5 4.5L7 10l5.5 5.5" : "M7.5 4.5L13 10l-5.5 5.5"} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ImageSlideshow({ value, alt }: { value: unknown; alt: string }) {
  const images = imageList(value);
  const [i, setI] = useState(0);
  if (!images.length) return null;
  const cur = i < images.length ? i : 0;

  function go(d: number, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setI((cur + d + images.length) % images.length);
  }

  return (
    <div className="image-slideshow">
      {images.map((url, idx) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={url + idx}
          className={"image-slide" + (idx === cur ? " active" : "")}
          src={url}
          alt={alt}
          aria-hidden={idx !== cur}
        />
      ))}
      {images.length > 1 && (
        <>
          <button className="image-slide-arrow image-slide-prev" type="button" aria-label="Gambar sebelumnya" onClick={(e) => go(-1, e)}><Chevron dir="left" /></button>
          <button className="image-slide-arrow image-slide-next" type="button" aria-label="Gambar berikutnya" onClick={(e) => go(1, e)}><Chevron dir="right" /></button>
          <span className="image-slide-counter" aria-live="polite">{cur + 1} / {images.length}</span>
        </>
      )}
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