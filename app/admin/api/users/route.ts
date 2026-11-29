import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const deny = await requireAdmin(req);
  if (deny) return deny;

  const id = Number((await params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });

  // Wishlist items are removed automatically (onDelete: Cascade). Stores are kept.
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}