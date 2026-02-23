import { apiFetch } from '@/lib/api';

export default async function InventoryPage() {
  const cards = await apiFetch<Array<{ id: number; card: { name: string; rarity: string }; isLocked: boolean }>>('/inventory');
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {cards.map((c) => (
        <div key={c.id} className="rounded-xl border border-border bg-panel p-4">
          <p>{c.card.name}</p>
          <p>{c.card.rarity}</p>
          <p>{c.isLocked ? 'Locked' : 'Free'}</p>
        </div>
      ))}
    </div>
  );
}
