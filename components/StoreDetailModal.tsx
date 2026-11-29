"use client";

import { useEffect } from "react";
import ImageSlideshow from "@/components/ImageSlideshow";
import { formatStoreHours, imageList, storeIsOpen, type MenuItem, type Store } from "@/lib/home";

export default function StoreDetailModal({
  store, menus, now, onClose, onOpenMenu,
}: {
  store?: Store;
  menus: MenuItem[];
  now: Date;
  onClose: () => void;
  onOpenMenu: (id: number) => void;
}) {
  const open = store ? storeIsOpen(store, now) : false;

  useEffect(() => {
    if (!store) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store, onClose]);

  return (
    <div className={"modal-backdrop" + (store ? " active" : "")} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal modal-lg store-modal">
        {store && (
          <>
            <div className="detail-hero store-modal-hero">
              {imageList(store.image_url).length ? (
                <ImageSlideshow value={store.image_url} alt={store.nama} zoomable />
              ) : (
                <div className="detail-hero-placeholder">Ceritanya Gambar Toko</div>
              )}
            </div>

            <div className="detail-content store-modal-body">
              <div className="detail-top">
                <span className={"detail-status " + (open ? "status-open" : "status-closed")}>
                  <i className="status-dot" />
                  {open ? "Buka sekarang" : "Tutup"}
                </span>
                <h3>{store.nama}</h3>
                <p className="meta">{store.alamat || "-"}</p>
              </div>

              <div className="store-stats">
                <div className="stat-tile">
                  <span className="stat-label">Rating</span>
                  <span className="stat-value">★ {store.rating || 0}</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-label">Jam Buka</span>
                  <span className="stat-value">{formatStoreHours(store)}</span>
                </div>
              </div>

              {store.maps_url && (
                <a
                  className="btn btn-mustard btn-maps"
                  href={store.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buka di Google Maps
                </a>
              )}

              <div className="menu-heading">
                <h4>Menu Tersedia</h4>
                {menus.length > 0 && <span className="menu-count">{menus.length} menu</span>}
              </div>
              <div className="detail-menu-list">
                {menus.length === 0 ? (
                  <p className="meta">Belum ada menu untuk toko ini.</p>
                ) : (
                  menus.map((m) => (
                    <div key={m.id} className="mini-menu-card" onClick={() => onOpenMenu(m.id)}>
                      {imageList(m.image_url).length ? (
                        <ImageSlideshow value={m.image_url} alt={m.nama} />
                      ) : (
                        <div className="mini-menu-img-placeholder"></div>
                      )}
                      <div className="mini-menu-info">
                        <h5>{m.nama}</h5>
                        <span className="price">{m.harga || ""}</span>
                      </div>
                      <span className="mini-menu-go" aria-hidden="true">›</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}