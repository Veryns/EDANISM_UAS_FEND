export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "time" | "number" | "image" | "select" | "store-select";
  required?: boolean;
  step?: string;
  min?: string;
  max?: string;
  options?: string[];
  optionLabels?: Record<string, string>;
};

export type ListConfig = {
  title: string;
  endpoint: string;
  columns: string[];
  fields: FieldDef[];
};

const t = (name: string, label: string): FieldDef => ({ name, label, type: "text" });
const ta = (name: string, label: string): FieldDef => ({ name, label, type: "textarea" });

export const CONTENT: Record<string, { title: string; fields: FieldDef[] }> = {
  hero: {
    title: "Hero Section",
    fields: [
      t("badge", "Badge (label kecil di atas judul)"), t("heading", "Heading"), ta("subheading", "Subheading"),
      t("search_placeholder", "Search Placeholder"), t("cta_primary", "Primary Button"), t("cta_secondary", "Secondary Button"),
    ],
  },
  toko_populer: {
    title: "Popular Stores Section",
    fields: [t("heading", "Heading"), ta("subheading", "Subheading"), t("link_text", "Link Label")],
  },
  menu_section: {
    title: "Menu Section",
    fields: [t("heading", "Heading"), ta("subheading", "Subheading")],
  },
  about: {
    title: "About Section",
    fields: [t("heading", "Heading"), ta("description", "Description")],
  },
  history: {
    title: "History Section",
    fields: [t("heading", "Heading"), ta("text", "Text")],
  },
  testimonial_section: {
    title: "Reviews Section",
    fields: [t("cta", "Review Button Label")],
  },
  cari_toko: {
    title: "Store Search Section",
    fields: [t("heading", "Heading"), ta("subheading", "Subheading")],
  },
  faq_section: {
    title: "FAQ Section",
    fields: [ta("heading", "Heading (Enter = baris baru)")],
  },
  contact: {
    title: "Contact Section",
    fields: [t("eyebrow", "Title"), t("heading", "Subtitle"), t("email", "Email"), t("whatsapp", "WhatsApp")],
  },
  footer: {
    title: "Footer",
    fields: [
      ta("tagline", "Tagline"), t("help_email", "Help Email"),
      t("help_whatsapp", "Help WhatsApp"), t("legal_terms_label", "Terms Label"),
      t("legal_privacy_label", "Privacy Label"), t("copyright", "Copyright"),
      t("instagram_url", "Instagram URL"), t("tiktok_url", "TikTok URL"), t("facebook_url", "Facebook URL"),
    ],
  },
  site: {
    title: "Site Settings",
    fields: [
      t("site_title", "Site Title (tab browser)"), 
      t("logo_text", "Logo Text"),
      t("nav_home", "Nav: Home"), 
      t("nav_cari_toko", "Nav: Cari Toko"), 
      t("nav_menu", "Nav: Menu"),
      t("nav_about", "Nav: About"), 
      t("nav_faq", "Nav: FAQ"), 
      t("nav_wishlist", "Nav: List Aku (saat login)"),
      t("nav_contact", "Nav: Contact"),
    ],
  },
};

export const LISTS: Record<string, ListConfig> = {
  stores: {
    title: "Toko",
    endpoint: "stores",
    columns: ["image_url", "nama", "alamat", "jam_buka", "status", "approval_status", "rating", "ulasan_count", "sort_order"],
    fields: [
      { name: "nama", label: "Nama Toko", type: "text", required: true },
      { name: "alamat", label: "Alamat", type: "text" },
      { name: "maps_url", label: "Link Google Maps (opsional)", type: "text" },
      { name: "jam_buka", label: "Jam Buka", type: "time", required: true },
      { name: "jam_tutup", label: "Jam Tutup", type: "time", required: true },
      { name: "sort_order", label: "Urutan tampil (kecil = lebih dulu, 3 teratas jadi Toko Populer)", type: "number", min: "0" },
      { name: "image_url", label: "Gambar Toko (pilih satu atau lebih)", type: "image" },
      {
        name: "approval_status", label: "Status Approval", type: "select",
        options: ["pending", "approved", "rejected"],
        optionLabels: { pending: "Menunggu", approved: "Disetujui", rejected: "Ditolak" },
      },
    ],
  },
  menu: {
    title: "Menu",
    endpoint: "menu",
    columns: ["image_url", "nama", "deskripsi", "harga", "store_id", "rating", "ulasan_count"],
    fields: [
      { name: "nama", label: "Nama Menu", type: "text", required: true },
      { name: "deskripsi", label: "Deskripsi", type: "text" },
      { name: "harga", label: "Harga (contoh: Rp 15.000)", type: "text" },
      { name: "image_url", label: "Gambar Menu (pilih satu atau lebih)", type: "image" },
      { name: "store_id", label: "Toko", type: "store-select" },
      { name: "sort_order", label: "Urutan (dipakai jika rating sama)", type: "number", min: "0" },
    ],
  },
  testimonials: {
    title: "Testimoni",
    endpoint: "testimonials",
    columns: ["nama", "target_nama", "ulasan", "waktu", "stars", "approved"],
    fields: [
      { name: "nama", label: "Nama", type: "text", required: true },
      { name: "ulasan", label: "Ulasan", type: "textarea" },
      { name: "waktu", label: "Keterangan Waktu (contoh: 2 hari yang lalu)", type: "text" },
      { name: "stars", label: "Jumlah Bintang (1-5)", type: "number", min: "1", max: "5" },
      { name: "sort_order", label: "Urutan tampil (kecil = lebih dulu)", type: "number", min: "0" },
      {
        name: "approved", label: "Status Approval", type: "select",
        options: ["0", "1"], optionLabels: { "0": "Menunggu Approval", "1": "Disetujui" },
      },
    ],
  },
  faqs: {
    title: "Pertanyaan",
    endpoint: "faqs",
    columns: ["question", "answer", "sort_order"],
    fields: [
      { name: "question", label: "Pertanyaan", type: "text", required: true },
      { name: "answer", label: "Jawaban", type: "textarea" },
      { name: "sort_order", label: "Urutan tampil (kecil = lebih dulu)", type: "number", min: "0" },
    ],
  },
};

export type Section = { kind: "content"; key: string } | { kind: "list"; key: string };

// A page (tab) can have several views, shown as pills above the content.
export type View = {
  id: string;
  label: string;
  kind?: "stats" | "users" | "approval";
  sections?: Section[];
};
export type Tab = { id: string; label: string; icon: string; views: View[] };
export type NavGroup = { label: string; tabs: Tab[] };

const content = (id: string, label: string, key: string): View => ({ id, label, sections: [{ kind: "content", key }] });

export const NAV: NavGroup[] = [
  {
    label: "Overview",
    tabs: [
      { id: "stats", label: "Dashboard", icon: "chart", views: [{ id: "main", label: "Dashboard", kind: "stats" }] },
      { id: "users", label: "Users", icon: "users", views: [{ id: "main", label: "Users", kind: "users" }] },
    ],
  },
  {
    label: "Manage",
    tabs: [
      {
        id: "stores", label: "Stores", icon: "store",
        views: [
          { id: "directory", label: "Directory", sections: [{ kind: "content", key: "toko_populer" }, { kind: "list", key: "stores" }] },
          { id: "approvals", label: "Approvals", kind: "approval" },
        ],
      },
      { id: "menu", label: "Menu", icon: "menu", views: [{ id: "main", label: "Menu", sections: [{ kind: "content", key: "menu_section" }, { kind: "list", key: "menu" }] }] },
      { id: "reviews", label: "Reviews", icon: "message", views: [{ id: "main", label: "Reviews", sections: [{ kind: "content", key: "testimonial_section" }, { kind: "list", key: "testimonials" }] }] },
      { id: "faq", label: "FAQ", icon: "help", views: [{ id: "main", label: "FAQ", sections: [{ kind: "content", key: "faq_section" }, { kind: "list", key: "faqs" }] }] },
    ],
  },
  {
    label: "Website",
    tabs: [
      {
        id: "homepage", label: "Homepage", icon: "layout",
        views: [
          content("hero", "Hero", "hero"),
          content("about", "About", "about"),
          content("history", "History", "history"),
          content("search", "Store search", "cari_toko"),
          content("contact", "Contact", "contact"),
          content("footer", "Footer", "footer"),
        ],
      },
      { id: "site", label: "Settings", icon: "settings", views: [content("main", "Settings", "site")] },
    ],
  },
];

export const TABS: Tab[] = NAV.flatMap((g) => g.tabs);

export function parseImageList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter(Boolean) as string[];
  if (typeof value !== "string" || !value) return [];
  try {
    const p = JSON.parse(value);
    if (Array.isArray(p)) return p.filter(Boolean);
  } catch {}
  return [value];
}