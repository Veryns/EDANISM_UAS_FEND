"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import StoreCard, { StoreResult } from "@/components/StoreCard";
import MenuCard from "@/components/MenuCard";
import TestimonialCard from "@/components/TestimonialCard";
import FaqAccordion from "@/components/FaqAccordion";
import { ChevronIcon } from "@/components/PjIcons";
import AuthModal from "@/components/AuthModal";
import ReviewModal from "@/components/ReviewModal";
import PjSelect from "@/components/PjSelect";
import StoreDetailModal from "@/components/StoreDetailModal";
import MenuDetailModal from "@/components/MenuDetailModal";
import { scrollToId, storeIsOpen, txt, type Content, type SiteData, type User } from "@/lib/home";

type PreviewPayload = {
  target: string;
  content?: { key: string; data: Record<string, string> };
  patch?: { kind: "store" | "menu" | "testimonial" | "faq"; item: Record<string, unknown> };
};

const MENU_UNGGULAN_LIMIT = 6;
const MENU_PAGE_SIZE = 4;
const TESTI_PAGE_SIZE = 6;

// Huruf vector "review" dari Figma (file ada di public/design/review-*.svg).
// Posisi & lebar dalam koordinat desain 1440x1781; dirender sebagai persen supaya ikut lebar bingkai.
const REVIEW_LETTERS: { n: string; x: number; w: number; y?: number; b?: number; cut?: "l" | "r" }[] = [
  // x / y / w = koordinat desain 1440 (y dari atas bingkai); b = jarak desain dari tepi bawah bingkai.
  { n: "r", x: 0, y: 236, w: 350, cut: "l" },
  { n: "e1", x: 388, y: 284, w: 575 },
  { n: "v", x: 932, y: 280, w: 509, cut: "r" },
  { n: "i", x: 34, b: 142, w: 438 },
  { n: "e2", x: 372, b: 274, w: 592 },
  { n: "w", x: 806, b: 147, w: 634, cut: "r" },
];

// Baris watermark "QUESTION" (left/top dalam persen dari section; desain asli 1440x2250).
const FAQ_WATERMARK = [
  { left: 0, top: 31, opacity: 0.85 },
  { left: -9, top: 48.7, opacity: 0.7 },
  { left: -18, top: 66.2, opacity: 0.55 },
  { left: -27, top: 83.8, opacity: 0.25 },
  { left: -36, top: 101.3, opacity: 0.25, extra: true },
  { left: -45, top: 118.8, opacity: 0.25, extra: true },
  { left: -54, top: 136.3, opacity: 0.25, extra: true },
];

export default function HomeClient({ only }: { only?: string }) {
  const show = (id: string) => !only || only === id;

  const [data, setData] = useState<SiteData>({ content: {}, stores: [], menu: [], testimonials: [], faqs: [] });
  const [loadError, setLoadError] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [wish, setWish] = useState<Record<string, boolean>>({});
  const [now, setNow] = useState(() => new Date());

  const [authTab, setAuthTab] = useState<"login" | "register" | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [storeDetailId, setStoreDetailId] = useState<number | null>(null);
  const [menuDetailId, setMenuDetailId] = useState<number | null>(null);

  const [fNama, setFNama] = useState("");
  const [fStatus, setFStatus] = useState("Semua Status");
  const [fSort, setFSort] = useState("Rating Tertinggi");
  const [applied, setApplied] = useState({ nama: "", status: "Semua Status", sort: "Rating Tertinggi" });

  const [testiPage, setTestiPage] = useState(1);
  const [menuPage, setMenuPage] = useState(1);

  // ---- Live preview admin: draf dari admin menimpa data sementara (tidak disimpan) ----
  const [pv, setPv] = useState<PreviewPayload | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    if (window.parent === window || !new URLSearchParams(window.location.search).has("pv")) return;
    setPreviewMode(true);
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === "pv-update") setPv(e.data.payload as PreviewPayload);
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "pv-ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const view = useMemo<SiteData>(() => {
    if (!pv) return data;
    let d = data;
    if (pv.content) {
      const k = pv.content.key;
      d = { ...d, content: { ...d.content, [k]: { ...(d.content[k] || {}), ...pv.content.data } as Content[string] } };
    }
    if (pv.patch) {
      const item = { ...pv.patch.item, id: Number(pv.patch.item.id ?? -1) } as Record<string, unknown> & { id: number };
      const put = <T extends { id: number }>(list: T[], it: T) => [it, ...list.filter((x) => x.id !== it.id)];
      if (pv.patch.kind === "store") {
        d = { ...d, stores: put(d.stores, item as unknown as SiteData["stores"][number]) };
      } else if (pv.patch.kind === "menu") {
        const store = d.stores.find((s) => s.id === Number(item.store_id));
        const it = { ...item, preview: true, store_id: item.store_id ? Number(item.store_id) : null,
          store_nama: store?.nama || item.store_nama, store_alamat: store?.alamat } as unknown as SiteData["menu"][number];
        d = { ...d, menu: put(d.menu, it) };
      } else if (pv.patch.kind === "testimonial") {
        d = { ...d, testimonials: put(d.testimonials, item as unknown as SiteData["testimonials"][number]) };
      } else if (pv.patch.kind === "faq") {
        d = { ...d, faqs: put(d.faqs, item as unknown as SiteData["faqs"][number]) };
      }
    }
    return d;
  }, [data, pv]);

  // Tampilkan hanya bagian yang sedang diedit: scroll ke sana & kabari tinggi iframe ke admin
  const lastScrolledTarget = useRef<string | null>(null);
  useEffect(() => {
    if (!previewMode || !pv) return;
    const t = pv.target;
    const header = document.querySelector(".pj-header") as HTMLElement | null;
    if (header) header.style.display = t === "footer" ? "none" : "";
    document.documentElement.style.scrollbarWidth = "none";
    const measure = () => {
      // Kunci preview ke satu section: sembunyikan semua section lain supaya scroll/klik hanya di section ini
      for (const id of ["beranda", "toko-populer", "menu", "tentang", "testimoni", "cari-toko", "faq", "kontak"]) {
        const sec = document.getElementById(id);
        if (sec) sec.style.display = id === t ? "" : "none";
      }
      const cf = document.querySelector(".pj-cf") as HTMLElement | null;
      if (cf) cf.style.display = t === "kontak" || t === "footer" ? "" : "none";
      const foot = document.querySelector(".pj-footer") as HTMLElement | null;
      if (foot) foot.style.display = t === "kontak" ? "none" : "";
      const el = t === "header" ? header : t === "footer" ? document.querySelector(".pj-footer") : document.getElementById(t);
      if (!el) return;
      const headerH = header && t !== "footer" ? header.getBoundingClientRect().height : 0;
      const r = el.getBoundingClientRect();
      const absTop = r.top + window.scrollY;
      // hero menimpa header, jadi mulai dari atas; section lain ditampilkan bersama header
      const top = t === "header" || t === "beranda" ? 0 : Math.max(0, absTop - headerH);
      const panel = t === "header" ? document.getElementById("pjMenu") : null;
      const height = t === "header" ? r.height + (panel ? panel.getBoundingClientRect().height : 0) : absTop + r.height - top;
      // scroll ke section hanya saat target berganti, supaya scroll/klik admin di preview tidak di-reset
      if (lastScrolledTarget.current !== t) {
        lastScrolledTarget.current = t;
        window.scrollTo(0, top);
      }
      window.parent.postMessage({ type: "pv-size", height: Math.ceil(height) }, window.location.origin);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [previewMode, pv, view]);

  const { content, stores, menu, testimonials, faqs } = view;

  useEffect(() => {
    function loadContent() {
      fetch("/api/site-content", { cache: "no-store" })
        .then((r) => r.json())
        .then((d: SiteData) => {
          setData(d);
          setLoadError(false);
          const title = d.content?.site?.site_title;
          if (typeof title === "string" && title) document.title = title;
        })
        .catch(() => setLoadError(true));
    }
    loadContent();
    // Perubahan dari admin langsung tampil saat tab situs dibuka kembali.
    const onVisible = () => { if (document.visibilityState === "visible") loadContent(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", loadContent);
    fetch("/api/user/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d.loggedIn) setUser({ nama: d.nama, email: d.email, role: d.role }); })
      .catch(() => {});
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", loadContent);
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(id);
  }, []);

  async function loadWishlist() {
    const rows: { item_type: string; item_id: number }[] = await fetch("/api/wishlist/ids")
      .then((r) => r.json())
      .catch(() => []);
    const next: Record<string, boolean> = {};
    if (Array.isArray(rows)) rows.forEach((r) => (next[`${r.item_type}:${r.item_id}`] = true));
    setWish(next);
  }

  useEffect(() => {
    if (user) loadWishlist();
    else setWish({});
  }, [user]);

  async function toggleWish(type: "menu" | "store", id: number) {
    if (!user) return setAuthTab("login");
    if (wish[`${type}:${id}`]) {
      await fetch(`/api/wishlist/${type}/${id}`, { method: "DELETE" });
    } else {
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_type: type, item_id: id }),
      });
    }
    loadWishlist();
  }

  async function logout() {
    await fetch("/api/user/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }

  function openReview() {
    if (!user) return setAuthTab("login");
    setReviewOpen(true);
  }

  function heroSearch(q: string) {
    setFNama(q);
    setApplied({ nama: q, status: fStatus, sort: fSort });
    scrollToId("cari-toko");
  }

  const filtered = useMemo(() => {
    const nama = applied.nama.trim().toLowerCase();
    const list = stores.filter((t) => {
      const matchNama = !nama || t.nama.toLowerCase().includes(nama);
      const open = storeIsOpen(t, now);
      const matchStatus =
        applied.status === "Semua Status" ||
        (applied.status === "Buka" && open) ||
        (applied.status === "Tutup" && !open);
      return matchNama && matchStatus;
    });
    if (applied.sort === "Rating Tertinggi") list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => a.nama.localeCompare(b.nama));
    return list;
  }, [stores, applied, now]);

  // Menu Unggulan: server sudah mengurutkan menu dari rating tertinggi.
  // Menu yang belum punya ulasan disetujui tidak ditampilkan, lalu diambil 6 teratas.
  const menuItems = menu
    .filter((m) => m.preview || (m.ulasan_count ?? 0) > 0)
    .slice(0, MENU_UNGGULAN_LIMIT);

  const testiPages = Math.max(1, Math.ceil(testimonials.length / TESTI_PAGE_SIZE));
  const tp = Math.min(testiPage, testiPages);
  const testiItems = testimonials.slice((tp - 1) * TESTI_PAGE_SIZE, tp * TESTI_PAGE_SIZE);

  const menuPages = Math.max(1, Math.ceil(menuItems.length / MENU_PAGE_SIZE));
  const mp = Math.min(menuPage, menuPages);
  const menuShown = menuItems.slice((mp - 1) * MENU_PAGE_SIZE, mp * MENU_PAGE_SIZE);

  const about = content.about || {};

  const storeDetail = stores.find((s) => s.id === storeDetailId);
  const menuDetail = menu.find((m) => m.id === menuDetailId);

  function openStore(id: number) { setMenuDetailId(null); setStoreDetailId(id); }
  function openMenu(id: number) { setStoreDetailId(null); setMenuDetailId(id); }

  const cls = (base: string) => base + (only ? " pj-only" : "");

  return (
    <>
      <Navbar
        logoText={txt(content, "site.logo_text", "Pisang Ijo")}
        content={content}
        forceOpen={
          previewMode && pv?.target === "header"
        }
        user={user}
        onLogin={() => setAuthTab("login")}
        onLogout={logout}
      />

      {!only && <Hero content={content} onSearch={heroSearch} />}

      {/* TOKO POPULER */}
      {show("toko-populer") && (
      <section className={cls("pj-sec pj-toko")} id="toko-populer">
        <div className="pj-wrap">
          <div className="pj-toko-head">
            <div>
              <h2 className="pj-toko-h">{txt(content, "toko_populer.heading", "Toko Populer & Rating")}</h2>
              <p className="pj-toko-sub">{txt(content, "toko_populer.subheading", "Temukan toko yang sesuai dengan citarasa kesukaanmu.")}</p>
            </div>
            <Link href="/cari-toko" className="pj-toko-link">{txt(content, "toko_populer.link_text", "Lihat semua toko")}</Link>
          </div>
          {loadError && <p className="pj-error">Gagal memuat data dari server.</p>}
          <div className="pj-store-grid">
            {stores.slice(0, 3).map((t, i) => (
              <StoreCard
                key={t.id} store={t} now={now} slot={i}
                wished={!!wish[`store:${t.id}`]}
                onWish={() => toggleWish("store", t.id)}
                onOpen={() => openStore(t.id)}
              />
            ))}
          </div>
        </div>
      </section>
      )}

      {/* MENU UNGGULAN */}
      {show("menu") && (
      <section className="pj-sec pj-menu" id="menu">
        <div className="pj-wrap">
          <h2 className="pj-menu-h">{txt(content, "menu_section.heading", "Menu Unggulan")}</h2>
          <p className="pj-menu-sub">{txt(content, "menu_section.subheading", "Pilih paduan rasa favorit untuk anda coba nanti")}</p>
          <div className="pj-menu-stage">
            {menuPages > 1 && (
              <button type="button" className="pj-arrow-sm pj-menu-prev" aria-label="Menu sebelumnya" disabled={mp === 1} onClick={() => setMenuPage(mp - 1)}>
                <ChevronIcon dir="left" />
              </button>
            )}
            <div className="pj-menu-grid">
              {menuShown.map((m, i) => (
                <MenuCard
                  key={m.id} menu={m} slot={i}
                  wished={!!wish[`menu:${m.id}`]}
                  onWish={() => toggleWish("menu", m.id)}
                  onOpen={() => openMenu(m.id)}
                  onOpenStore={openStore}
                />
              ))}
            </div>
            {menuPages > 1 && (
              <button type="button" className="pj-arrow-sm pj-menu-next" aria-label="Menu berikutnya" disabled={mp === menuPages} onClick={() => setMenuPage(mp + 1)}>
                <ChevronIcon dir="right" />
              </button>
            )}
          </div>
          {menuItems.length === 0 && (
            <p className="pj-empty">Belum ada menu yang dinilai. Jadilah yang pertama memberi ulasan!</p>
          )}
        </div>
      </section>
      )}

      {/* TENTANG */}
      {show("tentang") && (
      <section className="pj-sec pj-about" id="tentang">
        <div className="pj-wrap">
          <div className="pj-about-row pj-about-top">
            <div className="pj-pill pj-pill-1" aria-hidden="true" />
            <div className="pj-blob-dark">
              <h2 className="pj-about-h">{txt(content, "about.heading", "About Us")}</h2>
              <p className="pj-about-p">
                {txt(content, "about.description", "Pisang Ijo adalah platform yang menghubungkan para pecinta kuliner tradisional Makassar dengan mitra UMKM dan kedai lokal terbaik di seluruh Jabodetabek. Kami berkomitmen untuk melestarikan cita rasa nusantara melalui kemudahan pemesanan online, jaminan kebersihan, serta standar kualitas bahan baku kelapa dan pisang pilihan yang selalu segar setiap hari.")}
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="pj-coconut" src="/design/coconut.png" alt="Buah kelapa dibelah" width={491} height={361} />
          </div>
          <div className="pj-about-row pj-about-bottom">
            <div className="pj-pill pj-pill-2" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="pj-banana" src="/design/banana.png" alt="Sesisir pisang" width={486} height={385} />
            <div className="pj-blob-cream">
              <h2 className="pj-hist-h">{txt(content, "history.heading", "Sejarah")}</h2>
              <p className="pj-hist-p">
                {txt(content, "history.text", "Sejak pertama kali berdiri, kami konsisten menjaga kualitas rasa melalui pemilihan pisang pilihan yang matang pas, adonan lembut berbalut daun suji alami, dipadu dengan gurihnya vla santan dan es yang menyegarkan. Kini, kami terus berkembang dan memperluas jangkauan melalui kemitraan di berbagai titik strategis agar dapat melayani pelanggan setia dengan lebih dekat dan cepat.")}
              </p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* TESTIMONI / REVIEW */}
      {show("testimoni") && (
      <section className="pj-sec pj-review" id="testimoni">
        <div className="pj-drip pj-drip-1" aria-hidden="true" />
        <div className="pj-drip pj-drip-2" aria-hidden="true" />
        <div className="pj-rl-frame" aria-hidden="true">
          {REVIEW_LETTERS.map((l) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={l.n}
              className={"pj-rl" + (l.b !== undefined ? " pj-rl-b" : "") + (l.cut ? " pj-rl-cut-" + l.cut : "")}
              style={{ "--x": l.x, "--w": l.w, ...(l.b !== undefined ? { "--b": l.b } : { "--y": l.y }) } as unknown as CSSProperties}
              src={`/design/review-${l.n}.svg`}
              alt=""
              aria-hidden="true"
            />
          ))}
        </div>
        <div className="pj-wrap">
          <div className="pj-write-row">
            <button type="button" className="pj-write" onClick={openReview}>{txt(content, "testimonial_section.cta", "Tulis Ulasan")}</button>
          </div>
          <div className="pj-rv-stage">
            {testiPages > 1 && (
              <button type="button" className="pj-arrow-lg pj-rv-prev" aria-label="Ulasan sebelumnya" disabled={tp === 1} onClick={() => setTestiPage(tp - 1)}>
                <ChevronIcon dir="left" size={30} width={2.4} />
              </button>
            )}
            <div className="pj-rv-grid">
              {testiItems.map((t, i) => <TestimonialCard key={t.id} t={t} slot={i} />)}
            </div>
            {testiPages > 1 && (
              <button type="button" className="pj-arrow-lg pj-rv-next" aria-label="Ulasan berikutnya" disabled={tp === testiPages} onClick={() => setTestiPage(tp + 1)}>
                <ChevronIcon dir="right" size={30} width={2.4} />
              </button>
            )}
          </div>
        </div>
      </section>
      )}

      {/* CARI TOKO */}
      {show("cari-toko") && (
      <section className="pj-sec pj-cari" id="cari-toko">
        <div className="pj-wrap">
          <h2 className="pj-cari-h">{txt(content, "cari_toko.heading", "Cari Toko Es Pisang Ijo")}</h2>
          <p className="pj-cari-sub">{txt(content, "cari_toko.subheading", "Masukkan nama toko atau menu dan area/kota secara manual")}</p>

          <form
            className="pj-filter"
            onSubmit={(e) => { e.preventDefault(); setApplied({ nama: fNama, status: fStatus, sort: fSort }); }}
          >
            <div className="pj-field pj-fl-1">
              <label htmlFor="filterNama">Nama Toko / Menu</label>
              <input type="text" id="filterNama" className="pj-fi-1" placeholder="Nama Toko / Menu" value={fNama} onChange={(e) => setFNama(e.target.value)} />
            </div>
            <div className="pj-field pj-fl-2">
              <label htmlFor="filterStatus">Status Toko</label>
              <PjSelect id="filterStatus" value={fStatus} onChange={setFStatus} options={["Semua Status", "Buka", "Tutup"]} />
            </div>
            <div className="pj-field">
              <PjSelect id="filterSort" ariaLabel="Urutkan" value={fSort} onChange={setFSort} options={["Rating Tertinggi", "Nama A-Z"]} />
            </div>
            <button type="submit" className="pj-fbtn">Cari</button>
          </form>

          <p className="pj-count"><span>{filtered.length}</span> Toko Ditemukan</p>

          <div className="pj-rows">
            {filtered.map((t, i) => (
              <StoreResult key={t.id} store={t} now={now} index={i} onOpen={() => openStore(t.id)} />
            ))}
          </div>
        </div>
      </section>
      )}

      {/* FAQ */}
      {show("faq") && (
      <section className="pj-sec pj-faq" id="faq">
        <div className="pj-faq-bg" aria-hidden="true">
          <svg className="pj-cloud" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMin meet">
            <g fill="#FFF9EC">
              <circle cx="175" cy="330" r="48" /><circle cx="215" cy="410" r="62" /><circle cx="205" cy="335" r="52" />
              <circle cx="1210" cy="232" r="52" /><circle cx="1292" cy="226" r="44" /><circle cx="1262" cy="262" r="42" />
            </g>
          </svg>
          {/* Watermark QUESTION: teks diulang & dibuat selebar jendela; baris ekstra (pj-qo-x) hanya tampil di layar sangat lebar */}
          {FAQ_WATERMARK.map((w, i) => (
            <div
              key={i}
              className={"pj-qo" + (w.extra ? " pj-qo-x" : "")}
              style={{ left: `${w.left}%`, top: `${w.top}%`, opacity: w.opacity }}
            >
              {"QUESTION ".repeat(5)}
            </div>
          ))}
        </div>
        <div className="pj-wrap">
          <h2 className="pj-faq-h">You Asked<br />We Answered</h2>
          <FaqAccordion faqs={faqs} />
        </div>
        <svg className="pj-wave" viewBox="0 2000 1440 420" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-30 2137 C-25 2137 -17 2133 0 2137 C17 2140 41 2159 70 2157 C100 2155 145 2139 177 2127 C210 2116 235 2092 267 2089 C298 2087 331 2105 368 2113 C404 2121 443 2137 487 2139 C530 2142 590 2122 630 2127 C669 2132 695 2160 725 2170 C754 2180 782 2187 808 2187 C834 2187 856 2178 879 2170 C903 2162 927 2138 948 2137 C970 2136 976 2150 1010 2163 C1044 2176 1111 2209 1153 2213 C1195 2217 1228 2197 1260 2184 C1292 2171 1314 2147 1344 2134 C1373 2122 1419 2115 1440 2111 C1461 2107 1465 2111 1470 2111 L1470 2262 L-30 2262 Z" fill="#E0DECF" />
          <path d="M-30 2137 C-25 2137 -17 2133 0 2137 C17 2140 41 2159 70 2157 C100 2155 145 2139 177 2127 C210 2116 235 2092 267 2089 C298 2087 331 2105 368 2113 C404 2121 443 2137 487 2139 C530 2142 590 2122 630 2127 C669 2132 695 2160 725 2170 C754 2180 782 2187 808 2187 C834 2187 856 2178 879 2170 C903 2162 927 2138 948 2137 C970 2136 976 2150 1010 2163 C1044 2176 1111 2209 1153 2213 C1195 2217 1228 2197 1260 2184 C1292 2171 1314 2147 1344 2134 C1373 2122 1419 2115 1440 2111 C1461 2107 1465 2111 1470 2111 L1470 2000 L-30 2000 Z" fill="#70826A" />
          <path d="M-30 2137 C-25 2137 -17 2133 0 2137 C17 2140 41 2159 70 2157 C100 2155 145 2139 177 2127 C210 2116 235 2092 267 2089 C298 2087 331 2105 368 2113 C404 2121 443 2137 487 2139 C530 2142 590 2122 630 2127 C669 2132 695 2160 725 2170 C754 2180 782 2187 808 2187 C834 2187 856 2178 879 2170 C903 2162 927 2138 948 2137 C970 2136 976 2150 1010 2163 C1044 2176 1111 2209 1153 2213 C1195 2217 1228 2197 1260 2184 C1292 2171 1314 2147 1344 2134 C1373 2122 1419 2115 1440 2111 C1461 2107 1465 2111 1470 2111" fill="none" stroke="#17381B" strokeWidth="72" strokeLinecap="round" />
        </svg>
      </section>
      )}

      <div className="pj-cf">
      {/* KONTAK */}
      {show("kontak") && (
      <section className={cls("pj-sec pj-contact")} id="kontak">
        <div className="pj-c-card" aria-hidden="true" />
        {/* eslint-disable @next/next/no-img-element */}
        <img className="pj-cs pj-c-sql" src="/design/contact-sq-left.svg" alt="" aria-hidden="true" />
        <img className="pj-cs pj-c-sqr" src="/design/contact-sq-right.svg" alt="" aria-hidden="true" />
        {/* eslint-enable @next/next/no-img-element */}
        {only && <div className="pj-c-foot" aria-hidden="true" />}
        <div className="pj-wrap pj-contact-in">
          <h2 className="pj-contact-h">Contact</h2>
          <p className="pj-contact-sub">{txt(content, "contact.heading", "Mari ngobrol tentang rasa favoritmu")}</p>
          <div className="pj-contact-info">
            <p className="pj-contact-k">Email<br />WhatsApp CS</p>
            <p className="pj-contact-v">
              : {txt(content, "contact.email", "halo@pisangijo.com")}
              <br />
              : {txt(content, "contact.whatsapp", "+62 700 0000 0000")}
            </p>
          </div>
        </div>
      </section>
      )}

      {!only && <Footer content={content} />}
      </div>

      {authTab && (
        <AuthModal
          key={authTab}
          initialTab={authTab}
          onClose={() => setAuthTab(null)}
          onAuthed={setUser}
        />
      )}
      {reviewOpen && <ReviewModal stores={stores} menu={menu} onClose={() => setReviewOpen(false)} />}

      <StoreDetailModal
        store={storeDetail}
        menus={storeDetail ? menu.filter((m) => m.store_id === storeDetail.id) : []}
        now={now}
        onClose={() => setStoreDetailId(null)}
        onOpenMenu={openMenu}
      />
      <MenuDetailModal menu={menuDetail} onClose={() => setMenuDetailId(null)} onOpenStore={openStore} />
    </>
  );
}