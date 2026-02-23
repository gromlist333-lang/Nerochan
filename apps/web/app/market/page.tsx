'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

type Order = { id: number; price: number; card: { name: string; rarity: string } };

export default function MarketPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  const load = () => apiFetch<Order[]>('/market/orders?page=1&pageSize=30').then(setOrders);
  useEffect(load, []);

  const buy = async (orderId: number) => {
    await apiFetch('/market/buy', { method: 'POST', body: JSON.stringify({ orderId }) });
    load();
  };

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div key={order.id} className="rounded-xl border border-border bg-panel p-4">
          <p>{order.card.name}</p>
          <p>Rarity: {order.card.rarity}</p>
          <p>Price: {order.price}</p>
          <button className="mt-2 rounded bg-accent px-3 py-1" onClick={() => buy(order.id)}>
            Купить
          </button>
        </div>
      ))}
    </div>
  );
}
