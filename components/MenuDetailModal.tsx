"use client";

import { useEffect } from "react";
import ImageSlideshow from "@/components/ImageSlideshow";
import { imageList, type MenuItem } from "@/lib/home";

export default function MenuDetailModal({
  menu, onClose, onOpenStore,
}: { menu?: MenuItem; onClose: () => void; onOpenStore: (id: number) => void }) {
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, onClose]);

  return (
    <div className={"modal-backdrop" + (menu ? " active" : "")} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal modal-lg store-modal menu-modal">
        {menu && (
          <>
            <div className="detail-hero store-modal-hero">
              {imageList(menu.image_url).length ? (
                <ImageSlideshow value={menu.image_url} alt={menu.nama} zoomable />
              ) : (
                <div className="detail-hero-placeholder">Ceritanya Gambar Menu</div>
              )}
            </div>
            <div className="detail-content store-modal-body">
              <div className="detail-top">
                <span className="menu-eyebrow">Menu Pilihan</span>
                <h3>{menu.nama}</h3>
              </div>

              <div className="menu-chips">
                {menu.harga && <span className="menu-price-pill">{menu.harga}</span>}
                {!!menu.rating && (
                  <span className="menu-rating-pill">
                    ★ {menu.rating}
                    {!!menu.ulasan_count && <em>({menu.ulasan_count} ulasan)</em>}
                  </span>
                )}
              </div>

              <div className="menu-desc">
                <span className="menu-desc-label">Deskripsi</span>
                <p>{menu.deskripsi || "Tidak ada deskripsi untuk menu ini."}</p>
              </div>

              <div className="menu-store-wrap">
                {menu.store_id ? (
                  <button type="button" className="menu-store-card" onClick={() => onOpenStore(menu.store_id as number)}>
                    <span className="menu-store-pin" aria-hidden="true">⌖</span>
                    <span className="menu-store-text">
                      <small>Dijual di</small>
                      <strong>{menu.store_nama || ""}</strong>
                      <span>{menu.store_alamat || ""}</span>
                    </span>
                    <span className="menu-store-cta">Lihat Toko <b>›</b></span>
                  </button>
                ) : (
                  <p className="meta">Toko belum ditentukan.</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}