import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const deny = await requireAdmin(req);
  if (deny) return deny;

  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });

  try {
    await prisma.$transaction([
      // Wishlist ikut terhapus otomatis (onDelete: Cascade); kunjungan dilepas dari akun.
      prisma.siteVisit.updateMany({ where: { user_id: id }, data: { user_id: null } }),
      // Akhiri sesi login akun ini supaya tidak bisa dipakai lagi.
      prisma.session.deleteMany({
        where: { OR: [{ data: { contains: `"userId":${id},` } }, { data: { contains: `"userId":${id}}` } }] },
      }),
      prisma.user.delete({ where: { id } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(`Gagal menghapus user (id=${id}):`, err);
    return NextResponse.json({ error: "Gagal menghapus akun: " + (err instanceof Error ? err.message : String(err)) }, { status: 500 });
  }
}