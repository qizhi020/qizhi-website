import { Mail } from 'lucide-react';
import { listMessages } from '@/lib/data';
import { DeleteButton } from '@/components/admin/delete-button';

export const dynamic = 'force-dynamic';

export default function AdminMessagesPage() {
  const messages = listMessages(200);

  return (
    <div>
      <h1 className="font-serif text-2xl font-semibold text-foreground">访客留言</h1>
      <p className="mt-1 text-sm text-muted-foreground">「联系我们」页面收到的咨询，共 {messages.length} 条</p>

      {messages.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-white p-12 text-center text-sm text-muted-foreground">
          暂无留言
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="rounded-xl border border-border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 font-medium text-foreground">
                    <Mail className="h-4 w-4 text-primary" />
                    {m.name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {m.contact} · {new Date(m.created_at).toLocaleString('zh-CN', { hour12: false })}
                  </p>
                </div>
                <DeleteButton
                  endpoint={`/api/admin/messages/${m.id}`}
                  confirmText={`确定删除 ${m.name} 的留言吗？`}
                />
              </div>
              <p className="mt-3 whitespace-pre-wrap rounded-lg bg-[#faf6ef] p-3 text-sm leading-relaxed text-foreground">
                {m.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
