import { NextResponse } from 'next/server';
import { createMessage } from '@/lib/data';

export const dynamic = 'force-dynamic';

interface ContactBody {
  name?: unknown;
  contact?: unknown;
  content?: unknown;
}

/** POST /api/contact 留言提交 */
export async function POST(request: Request) {
  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return NextResponse.json({ success: false, error: '请求格式错误' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const contact = typeof body.contact === 'string' ? body.contact.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';

  if (!name || !contact || !content) {
    return NextResponse.json(
      { success: false, error: '请填写姓名、联系方式和留言内容' },
      { status: 400 },
    );
  }
  if (name.length > 50 || contact.length > 100 || content.length > 2000) {
    return NextResponse.json({ success: false, error: '内容长度超出限制' }, { status: 400 });
  }

  const id = createMessage({ name, contact, content });
  return NextResponse.json({ success: true, data: { id } });
}
