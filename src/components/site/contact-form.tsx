'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

/** 留言表单：提交至 /api/contact */
export function ContactForm() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [content, setContent] = useState('');
  const [state, setState] = useState<SubmitState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState('submitting');
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, content }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (res.ok && json.success) {
        setState('success');
      } else {
        setState('error');
        setErrorMsg(json.error || '提交失败，请稍后重试');
      }
    } catch {
      setState('error');
      setErrorMsg('网络异常，请稍后重试');
    }
  };

  if (state === 'success') {
    return (
      <div className="flex h-full min-h-72 flex-col items-center justify-center rounded-2xl border border-border bg-card p-8 text-center">
        <CheckCircle2 className="h-14 w-14 text-primary" aria-hidden />
        <h3 className="mt-4 font-serif text-xl font-bold text-foreground">留言提交成功</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          感谢您的关注与支持，我们会尽快与您取得联系。
        </p>
        <button
          type="button"
          onClick={() => {
            setName('');
            setContact('');
            setContent('');
            setState('idle');
          }}
          className="mt-6 rounded-full border border-primary/60 px-6 py-2 text-sm font-medium text-clay transition-colors hover:bg-accent"
        >
          再写一条
        </button>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/40';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
    >
      <h3 className="font-serif text-xl font-bold text-foreground">在线留言</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">
        如您有合作意向或想了解我们的项目，欢迎给我们留言
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-foreground">
            姓名 <span className="text-primary">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="请输入您的姓名"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact-way" className="mb-1.5 block text-sm font-medium text-foreground">
            联系方式 <span className="text-primary">*</span>
          </label>
          <input
            id="contact-way"
            type="text"
            required
            maxLength={100}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="手机号或电子邮箱"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact-content" className="mb-1.5 block text-sm font-medium text-foreground">
            留言内容 <span className="text-primary">*</span>
          </label>
          <textarea
            id="contact-content"
            required
            maxLength={2000}
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="请输入您想咨询或合作的内容"
            className={`${inputClass} resize-none`}
          />
        </div>

        {state === 'error' && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive" role="alert">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={state === 'submitting'}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-clay disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state === 'submitting' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              提交中…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden />
              提交留言
            </>
          )}
        </button>
      </div>
    </form>
  );
}
