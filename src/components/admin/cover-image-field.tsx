'use client';

import { useRef, useState } from 'react';

interface Props {
  value: string;
  onChange: (v: string) => void;
}

/** 封面图字段：支持站内路径 / 外链输入，也支持直接上传图片 */
export function CoverImageField({ value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const onUpload = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || '上传失败');
        return;
      }
      onChange(data.url);
    } catch {
      setError('网络错误，上传失败');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-foreground">封面图</label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/... 或 https://..."
          className="min-w-0 flex-1 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="shrink-0 rounded-lg border border-primary/60 px-3.5 py-2.5 text-sm text-clay transition hover:bg-accent disabled:opacity-60"
        >
          {uploading ? '上传中…' : '上传图片'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onUpload(f);
          }}
        />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">支持 JPG / PNG / WebP / GIF，不超过 5MB；建议横版图片</p>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="封面预览" className="mt-2 h-28 w-auto rounded-lg border border-border object-cover" />
      )}
    </div>
  );
}
