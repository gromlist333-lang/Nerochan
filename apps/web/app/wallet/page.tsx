import { apiFetch } from '@/lib/api';

export default async function WalletPage() {
  const wallet = await apiFetch<{ total: number; balanceEarned: number; balancePaid: number }>('/wallet');
  const ledger = await apiFetch<Array<{ id: number; type: string; amount: number; sourceType: string }>>('/wallet/ledger?page=1&pageSize=20');

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-panel p-4">
        <p>Total: {wallet.total}</p>
        <p>Earned: {wallet.balanceEarned}</p>
        <p>Paid: {wallet.balancePaid}</p>
      </div>
      <div className="rounded-xl border border-border bg-panel p-4">
        <h3 className="mb-2 font-semibold">Ledger</h3>
        {ledger.map((entry) => (
          <p key={entry.id}>
            #{entry.id} {entry.type} {entry.amount} ({entry.sourceType})
          </p>
        ))}
      </div>
    </div>
  );
}
