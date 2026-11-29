import Link from "next/link";
import { txt, type Content } from "@/lib/home";
import { FaInstagram, FaTiktok, FaFacebook, FaArrowUp } from "react-icons/fa6";

// Rapikan URL dari admin: tambahkan https:// jika belum ada skema. Kosong = null (tombol tidak aktif).
function socialHref(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
}

export default function Footer({ content = {} }: { content?: Content }) {
  const instagram = socialHref(txt(content, "footer.instagram_url", ""));
  const tiktok = socialHref(txt(content, "footer.tiktok_url", ""));
  const facebook = socialHref(txt(content, "footer.facebook_url", ""));

  return (
    <footer className="pj-sec pj-footer">
      <div className="pj-wrap">
        <div className="pj-f-main">
          <div className="pj-f-about">
            <p className="pj-fh pj-f-brand">{txt(content, "site.logo_text", "Pisang Ijo")}</p>
            <div className="pj-ft pj-f-desc">
              {txt(content, "footer.tagline", "Platform untuk menjelajahi menu dan toko es pisang ijo").replace(/\s*\bdemo\b/gi, "")}
              <span className="pj-social">
                <a
                  aria-label="Instagram"
                  {...(instagram
                    ? { href: instagram, target: "_blank", rel: "noopener noreferrer" }
                    : { "aria-disabled": true })}
                >
                  <FaInstagram />
                </a>
                <a
                  aria-label="TikTok"
                  {...(tiktok
                    ? { href: tiktok, target: "_blank", rel: "noopener noreferrer" }
                    : { "aria-disabled": true })}
                >
                  <FaTiktok />
                </a>
                <a
                  aria-label="Facebook"
                  {...(facebook
                    ? { href: facebook, target: "_blank", rel: "noopener noreferrer" }
                    : { "aria-disabled": true })}
                >
                  <FaFacebook />
                </a>
              </span>
            </div>
          </div>
          <div className="pj-f-col pj-f-c1">
            <p className="pj-fh">Tautan Cepat</p>
            <ul className="pj-ft">
              <li><Link href="/menu">Menu</Link></li>
              <li><Link href="/cari-toko">Cari Toko</Link></li>
              <li><Link href="/tentang">Tentang Kami</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
            </ul>
          </div>
          <div className="pj-f-col pj-f-c2">
            <p className="pj-fh">Bantuan &amp; Kontak</p>
            <ul className="pj-ft">
              <li>{txt(content, "footer.help_email", "halo@pisangijokita.com")}</li>
              <li>WhatsApp CS : {txt(content, "footer.help_whatsapp", "+62 800 0000 0000")}</li>
            </ul>
          </div>
          <div className="pj-f-col pj-f-c3">
            <p className="pj-fh">Legal</p>
            <ul className="pj-ft">
              <li><a href="#">{txt(content, "footer.legal_terms_label", "Syarat & Ketentuan")}</a></li>
              <li><a href="#">{txt(content, "footer.legal_privacy_label", "Kebijakan Privasi")}</a></li>
            </ul>
          </div>
        </div>
        <div className="pj-f-line" />
        <div className="pj-f-bottom">
          <p className="pj-ft pj-f-copy">&copy; {txt(content, "footer.copyright", "2026 Pisang Ijo")}</p>
          <a href="#" className="pj-totop" aria-label="Kembali ke atas"><FaArrowUp /></a>
        </div>
      </div>
    </footer>
  );
}