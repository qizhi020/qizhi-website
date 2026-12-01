'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  endpoint: string;
  confirmText: string;
}

export function DeleteButton({ endpoint, confirmText }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const onDelete = async () => {
    if (!window.confirm(confirmText)) return;
    setLoading(true);
    try {
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        window.alert(data.error || '删除失败');
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={onDelete}
      disabled={loading}
      className="text-sm text-red-600 hover:underline disabled:opacity-50"
    >
      {loading ? '删除中…' : '删除'}
    </button>
  );
}
