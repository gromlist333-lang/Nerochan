import { apiFetch } from '@/lib/api';

export default async function HomePage() {
  const wallet = await apiFetch<{ total: number; balanceEarned: number; balancePaid: number }>('/wallet');
  const packs = await apiFetch<Array<{ id: number; name: string; price: number }>>('/packs');
  const orders = await apiFetch<Array<{ id: number }>>('/market/orders?page=1&pageSize=5');

  return (
    <section className="grid gap-4 md:grid-cols-3">
      <div className="rounded-xl border border-border bg-panel p-4">
        <h2 className="mb-2 font-semibold">Баланс</h2>
        <p>Total: {wallet.total}</p>
        <p>Earned: {wallet.balanceEarned}</p>
        <p>Paid: {wallet.balancePaid}</p>
      </div>
      <div className="rounded-xl border border-border bg-panel p-4">
        <h2 className="mb-2 font-semibold">Паки</h2>
        <p>Доступно паков: {packs.length}</p>
      </div>
      <div className="rounded-xl border border-border bg-panel p-4">
        <h2 className="mb-2 font-semibold">Маркет</h2>
        <p>Открытых ордеров: {orders.length}</p>
      </div>
    </section>
  );
}
