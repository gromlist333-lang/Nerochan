'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

type Pack = { id: number; name: string; price: number; type: string };

export default function PacksPage() {
  const [packs, setPacks] = useState<Pack[]>([]);

  useEffect(() => {
    apiFetch<Pack[]>('/packs').then(setPacks);
  }, []);

  const buy = async (packId: number) => {
    const purchase = await apiFetch<{ id: number }>('/packs/buy', {
      method: 'POST',
      body: JSON.stringify({ packId }),
    });
    window.location.href = `/packs/open/${purchase.id}`;
  };

  return (
    <div className="space-y-3">
      {packs.map((pack) => (
        <div key={pack.id} className="rounded-xl border border-border bg-panel p-4">
          <p className="font-semibold">{pack.name}</p>
          <p>Type: {pack.type}</p>
          <p>Price: {pack.price}</p>
          <button className="mt-2 rounded bg-accent px-3 py-1" onClick={() => buy(pack.id)}>
            Купить
          </button>
        </div>
      ))}
    </div>
  );
}
