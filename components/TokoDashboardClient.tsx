"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import ImageManager from "@/components/ImageManager";
import { imageList } from "@/lib/home";
import "../app/toko-dashboard.css";

type MenuRow = { id: number; nama: string; harga?: string | null; image_url?: string | null };
type Review = { id: number; nama: string; ulasan: string; waktu: string; stars: number; approved: number };
type Msg = { text: string; ok: boolean } | null;

function rupiah(value: string) {
  const digits = value.replace(/[^0-9]/g, "");
  return digits ? "Rp " + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : "";
}

export default function TokoDashboardClient() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [whoami, setWhoami] = useState("");

  const [store, setStore] = useState({ nama: "", alamat: "", maps_url: "", jam_buka: "", jam_tutup: "" });
  const [storeImages, setStoreImages] = useState<string[]>([]);
  const [storeMsg, setStoreMsg] = useState<Msg>(null);

  const [menus, setMenus] = useState<MenuRow[]>([]);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [menuNama, setMenuNama] = useState("");
  const [menuHarga, setMenuHarga] = useState("");
  const [menuImages, setMenuImages] = useState<string[]>([]);
  const [menuMsg, setMenuMsg] = useState<Msg>(null);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);

  const [confirmId, setConfirmId] = useState<number | null>(null);

  const loadStore = useCallback(async () => {
    const d = await fetch("/api/toko/me").then((r) => r.json());
    const s = d.store || {};
    setStore({
      nama: s.nama || "",
      alamat: s.alamat || "",
      maps_url: s.maps_url || "",
      jam_buka: s.jam_buka || "",
      jam_tutup: s.jam_tutup || "",
    });
    setStoreImages(imageList(s.image_url));
  }, []);

  const loadMenu = useCallback(async () => {
    const rows = await fetch("/api/toko/menu").then((r) => r.json());
    setMenus(Array.isArray(rows) ? rows : []);
    setMenuLoaded(true);
  }, []);

  const loadReviews = useCallback(async () => {
    const rows = await fetch("/api/toko/testimonials").then((r) => r.json());
    setReviews(Array.isArray(rows) ? rows : []);
    setReviewsLoaded(true);
  }, []);

  useEffect(() => {
    document.title = "Dashboard Toko — Pisang Ijo";
    fetch("/api/user/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.loggedIn || d.role !== "toko" || d.status !== "approved") {
          router.replace("/");
          return;
        }
        setWhoami(d.nama || "");
        setReady(true);
        loadStore();
        loadMenu();
        loadReviews();
      })
      .catch(() => router.replace("/"));
  }, [router, loadStore, loadMenu, loadReviews]);

  async function logout() {
    await fetch("/api/user/logout", { method: "POST" }).catch(() => {});
    router.push("/");
  }

  async function saveStore(e: React.FormEvent) {
    e.preventDefault();
    setStoreMsg(null);
    const res = await fetch("/api/toko/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...store, nama: store.nama.trim(), alamat: store.alamat.trim(), maps_url: store.maps_url.trim(), images: storeImages }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return setStoreMsg({ text: d.error || "Gagal menyimpan.", ok: false });
    setStoreMsg({ text: "Perubahan tersimpan.", ok: true });
    loadStore();
  }

  function exitEdit() {
    setEditingId(null);
    setMenuNama("");
    setMenuHarga("");
    setMenuImages([]);
  }

  function startEdit(m: MenuRow) {
    setEditingId(m.id);
    setMenuNama(m.nama || "");
    setMenuHarga(rupiah(String(m.harga || "")));
    setMenuImages(imageList(m.image_url));
    setMenuMsg(null);
    document.getElementById("menuForm")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function saveMenu(e: React.FormEvent) {
    e.preventDefault();
    setMenuMsg(null);
    const editing = editingId !== null;
    const res = await fetch(editing ? `/api/toko/menu/${editingId}` : "/api/toko/menu", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: menuNama.trim(), harga: menuHarga.trim(), images: menuImages }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      return setMenuMsg({
        text: d.error || (editing ? "Gagal menyimpan perubahan." : "Gagal menambah menu."),
        ok: false,
      });
    }
    exitEdit();
    setMenuMsg({ text: editing ? "Perubahan menu tersimpan." : "Menu ditambahkan.", ok: true });
    loadMenu();
  }

  async function deleteMenu() {
    const id = confirmId;
    setConfirmId(null);
    if (id === null) return;
    const res = await fetch(`/api/toko/menu/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) exitEdit();
      loadMenu();
    }
  }

  if (!ready) return null;

  const initial = (whoami.trim().charAt(0) || "?").toUpperCase();
  const avg =
    reviewsLoaded && reviews.length
      ? (reviews.reduce((sum, r) => sum + (Number(r.stars) || 0), 0) / reviews.length).toFixed(1)
      : "–";

  return (
    <div className="td">
      <header className="td-header">
        <div className="td-header-in">
          <Link href="/" className="td-logo">Pisang Ijo</Link>
          <div className="td-actions">
            <div className="td-user">
              <span className="td-avatar" aria-hidden="true">{initial}</span>
              <span className="td-user-name">Halo, {whoami}</span>
            </div>
            <Link href="/" className="td-pill">Lihat Website</Link>
            <button type="button" className="td-pill" onClick={logout}>Logout</button>
          </div>
        </div>
      </header>

      <section className="td-hero">
        <div className="td-wrap">
          <span className="td-badge">Panel Toko</span>
          <h1 className="td-title">Dashboard Toko</h1>
          <p className="td-sub">Kelola informasi toko kamu di sini.</p>
          <div className="td-stats">
            <div className="td-stat"><strong>{menuLoaded ? menus.length : "–"}</strong><span>Menu</span></div>
            <div className="td-stat"><strong>{reviewsLoaded ? reviews.length : "–"}</strong><span>Ulasan</span></div>
            <div className="td-stat"><strong>{avg}</strong><span>Rating</span></div>
          </div>
        </div>
      </section>

      <main className="td-main td-wrap">
        {/* ===== Informasi Toko ===== */}
        <div className="td-card">
          <div className="td-card-head">
            <div>
              <h2 className="td-card-title">Informasi Toko</h2>
              <p className="td-card-sub">Foto, alamat, dan jam operasional tokomu.</p>
            </div>
          </div>

          <div className="td-upload">
            <span className="td-label">Gambar Toko</span>
            <ImageManager
              images={storeImages}
              onChange={setStoreImages}
              max={10}
              onError={(t) => setStoreMsg({ text: t, ok: false })}
            />
            <p className="td-hint">
              Bisa pilih beberapa gambar sekaligus. Gambar pertama jadi sampul. Maks 3MB per gambar (JPG/PNG/WEBP).
            </p>
          </div>

          <form onSubmit={saveStore}>
            <div className="td-field">
              <label className="td-label" htmlFor="storeNama">Nama Toko</label>
              <input id="storeNama" type="text" required value={store.nama} onChange={(e) => setStore({ ...store, nama: e.target.value })} />
            </div>
            <div className="td-field">
              <label className="td-label" htmlFor="storeAlamat">Alamat</label>
              <textarea id="storeAlamat" rows={2} value={store.alamat} onChange={(e) => setStore({ ...store, alamat: e.target.value })} />
            </div>
            <div className="td-field">
              <label className="td-label" htmlFor="storeMapsUrl">Link Google Maps</label>
              <input id="storeMapsUrl" type="url" inputMode="url" placeholder="https://maps.app.goo.gl/..." value={store.maps_url} onChange={(e) => setStore({ ...store, maps_url: e.target.value })} />
              <p className="td-hint">Buka toko kamu di Google Maps, tekan Bagikan, lalu tempel tautannya di sini. Kosongkan untuk menghapus tombol peta.</p>
            </div>
            <div className="td-row">
              <div className="td-field">
                <label className="td-label" htmlFor="storeJamBuka">Jam Buka</label>
                <input id="storeJamBuka" type="time" value={store.jam_buka} onChange={(e) => setStore({ ...store, jam_buka: e.target.value })} />
              </div>
              <div className="td-field">
                <label className="td-label" htmlFor="storeJamTutup">Jam Tutup</label>
                <input id="storeJamTutup" type="time" value={store.jam_tutup} onChange={(e) => setStore({ ...store, jam_tutup: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="td-btn">Simpan Perubahan</button>
            {storeMsg && <div className={"td-msg show " + (storeMsg.ok ? "ok" : "err")}>{storeMsg.text}</div>}
          </form>
        </div>

        {/* ===== Menu Toko ===== */}
        <div className="td-card">
          <div className="td-card-head">
            <div>
              <h2 className="td-card-title">Menu Toko</h2>
              <p className="td-card-sub">Tambah, ubah, atau hapus menu yang kamu jual.</p>
            </div>
          </div>

          <div className="td-menu-list">
            {!menuLoaded && <p className="td-empty">Memuat menu...</p>}
            {menuLoaded && menus.length === 0 && (
              <p className="td-empty">Belum ada menu. Tambahkan menu pertama kamu di bawah.</p>
            )}
            {menus.map((m) => {
              const pics = imageList(m.image_url);
              return (
                <div className="td-menu-row" key={m.id}>
                  {pics[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="td-menu-img" src={pics[0]} alt={m.nama} />
                  ) : (
                    <div className="td-menu-img placeholder">Tanpa gambar</div>
                  )}
                  <div className="td-menu-info">
                    <strong className="td-menu-name">{m.nama}</strong>
                    <div className="td-menu-meta">
                      <span className={"td-price" + (m.harga ? "" : " empty")}>{m.harga || "Harga belum diisi"}</span>
                      {pics.length > 1 && <span className="td-photos">{pics.length} foto</span>}
                    </div>
                  </div>
                  <div className="td-menu-actions">
                    <button type="button" className="td-chip-btn" onClick={() => startEdit(m)}>Edit</button>
                    <button type="button" className="td-chip-btn danger" onClick={() => setConfirmId(m.id)}>Hapus</button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={"td-form-box" + (editingId !== null ? " editing" : "")}>
            <h3 className="td-form-title">{editingId !== null ? "Edit Menu" : "Tambah Menu Baru"}</h3>

            <div className="td-upload">
              <span className="td-label">Gambar Menu</span>
              <ImageManager
                images={menuImages}
                onChange={setMenuImages}
                max={10}
                onError={(t) => setMenuMsg({ text: t, ok: false })}
              />
              <p className="td-hint">
                Bisa pilih beberapa gambar sekaligus (maks 10). Gambar pertama jadi sampul. Maks 3MB per gambar.
              </p>
            </div>

            <form id="menuForm" onSubmit={saveMenu}>
              <div className="td-field">
                <label className="td-label" htmlFor="menuNama">Nama Menu</label>
                <input id="menuNama" type="text" maxLength={100} required value={menuNama} onChange={(e) => setMenuNama(e.target.value)} />
              </div>
              <div className="td-field">
                <label className="td-label" htmlFor="menuHarga">Harga</label>
                <input
                  id="menuHarga"
                  type="text"
                  inputMode="numeric"
                  placeholder="Rp 15.000"
                  value={menuHarga}
                  onFocus={() => { if (!menuHarga) setMenuHarga("Rp "); }}
                  onChange={(e) => setMenuHarga(rupiah(e.target.value))}
                />
              </div>
              <div className="td-btn-row">
                <button type="submit" className="td-btn">
                  {editingId !== null ? "Simpan Perubahan" : "Tambah Menu"}
                </button>
                {editingId !== null && (
                  <button type="button" className="td-btn td-btn-ghost" onClick={exitEdit}>Batal</button>
                )}
              </div>
              {menuMsg && <div className={"td-msg show " + (menuMsg.ok ? "ok" : "err")}>{menuMsg.text}</div>}
            </form>
          </div>
        </div>

        {/* ===== Ulasan Masuk ===== */}
        <div className="td-card">
          <div className="td-card-head">
            <div>
              <h2 className="td-card-title">Ulasan Masuk</h2>
              <p className="td-card-sub">Lihat apa kata pelanggan tentang tokomu.</p>
            </div>
          </div>
          <div>
            {!reviewsLoaded && <p className="td-empty">Memuat ulasan...</p>}
            {reviewsLoaded && reviews.length === 0 && <p className="td-empty">Belum ada ulasan masuk.</p>}
            {reviews.map((r) => {
              const n = Math.min(5, Math.max(0, Number(r.stars) || 5));
              return (
                <div className="td-review" key={r.id}>
                  <div className="td-review-top">
                    <span className="td-review-name">
                      {r.nama}
                      {Number(r.approved) !== 1 && <span className="td-pending">Menunggu approval admin</span>}
                    </span>
                    <span className="td-stars">{"★".repeat(n) + "☆".repeat(5 - n)}</span>
                  </div>
                  <p className="td-review-text">{r.ulasan}</p>
                  <p className="td-review-when">{r.waktu}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <div
        className={"td-overlay" + (confirmId !== null ? " open" : "")}
        onClick={(e) => { if (e.target === e.currentTarget) setConfirmId(null); }}
      >
        <div className="td-confirm">
          <h3>Konfirmasi</h3>
          <p>Hapus menu ini? Ulasan untuk menu ini juga ikut terhapus.</p>
          <div className="td-confirm-actions">
            <button type="button" className="td-confirm-cancel" onClick={() => setConfirmId(null)}>Batal</button>
            <button type="button" className="td-confirm-ok" onClick={deleteMenu}>Ya, Hapus</button>
          </div>
        </div>
      </div>
    </div>
  );
}