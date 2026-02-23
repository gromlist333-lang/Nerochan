'use client';

import { apiFetch } from '@/lib/api';
import { useState } from 'react';

export default function OpenPackPage({ params }: { params: { id: string } }) {
  const [result, setResult] = useState<number[] | null>(null);

  const open = async () => {
    const data = await apiFetch<{ openedCardIds: number[] }>('/packs/open', {
      method: 'POST',
      body: JSON.stringify({ packOpenId: Number(params.id) }),
    });
    setResult(data.openedCardIds);
  };

  return (
    <div className="rounded-xl border border-border bg-panel p-4">
      <h2 className="mb-3 text-xl font-semibold">Open pack #{params.id}</h2>
      <button className="rounded bg-accent px-3 py-1" onClick={open}>
        Открыть
      </button>
      {result && <p className="mt-3">Cards: {result.join(', ')}</p>}
    </div>
  );
}
