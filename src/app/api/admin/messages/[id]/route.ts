import { NextRequest, NextResponse } from 'next/server';
import { deleteMessage } from '@/lib/data';
import { ensureAdmin } from '@/lib/admin-api';

interface Ctx {
  params: Promise<{ id: string }>;
}

/** DELETE /api/admin/messages/[id] 删除访客留言 */
export async function DELETE(_request: NextRequest, ctx: Ctx) {
  const guard = await ensureAdmin();
  if (guard) return guard;
  const id = Number((await ctx.params).id);
  deleteMessage(id);
  return NextResponse.json({ ok: true });
}
