"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { txt, type Content, type User } from "@/lib/home";

export default function Navbar({
  logoText = "Pisang Ijo", content = {}, forceOpen = false, user, onLogin, onLogout,
}: { logoText?: string; content?: Content; forceOpen?: boolean; user: User | null; onLogin: () => void; onLogout: () => void }) {
  // Nama menu bisa diganti dari Admin > Settings; kosong = pakai nama bawaan
  const label = (key: string, fallback: string) => txt(content, `site.${key}`, fallback) || fallback;
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const isOpen = open || forceOpen;

  // Esc menutup menu; kembali ke lebar desktop juga menutupnya
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.matchMedia("(min-width: 75.01rem)").matches) setOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header className="pj-header">
      <div className="pj-header-in">
        <Link href="/" className="pj-logo" onClick={close}>{logoText}</Link>
        <button
          type="button"
          className="pj-burger"
          aria-label={
            isOpen ? "Tutup menu" : "Buka menu"
          }
          aria-expanded={
            isOpen
          }
          aria-controls="pjMenu"
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
        <div id="pjMenu" className={"pj-menu-panel" + (isOpen ? " open" : "") + (forceOpen ? " pj-pv-open" : "")}>
          <nav className="pj-nav" onClick={close}>
            <Link href="/#beranda">{label("nav_home", "Home")}</Link>
            <Link href="/#cari-toko">{label("nav_cari_toko", "Cari Toko")}</Link>
            <Link href="/#menu">{label("nav_menu", "Menu")}</Link>
            <Link href="/#tentang">{label("nav_about", "About")}</Link>
            <Link href="/#faq">{label("nav_faq", "FAQ")}</Link>
            {user && <Link href="/wishlist">{label("nav_wishlist", "List Aku")}</Link>}
            <Link href="/#kontak">{label("nav_contact", "Contact")}</Link>
          </nav>
          <div id="authArea" className="pj-auth">
            {user ? (
              <div className="pj-user">
                <span>Hai, {user.nama}</span>
                {user.role === "toko" && <a href="/toko-dashboard" className="pj-login pj-login-sm">Dashboard Toko</a>}
                <button type="button" className="pj-login pj-login-sm" onClick={() => { close(); onLogout(); }}>Logout</button>
              </div>
            ) : (
              <button type="button" className="pj-login" onClick={() => { close(); onLogin(); }}>Login / Sign In</button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
