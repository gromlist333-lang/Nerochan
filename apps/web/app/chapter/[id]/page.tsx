'use client';

import { apiFetch } from '@/lib/api';
import { useState } from 'react';

export default function ChapterPage({ params }: { params: { id: string } }) {
  const [scroll, setScroll] = useState(90);
  const [timeSpent, setTimeSpent] = useState(60);
  const [message, setMessage] = useState('');

  const complete = async () => {
    const res = await apiFetch<{ reward: number }>('/reading/complete', {
      method: 'POST',
      body: JSON.stringify({ chapterId: Number(params.id), scrollPercent: scroll, timeSpentSec: timeSpent }),
    });
    setMessage(`Completed! Reward: ${res.reward}`);
  };

  return (
    <div className="rounded-xl border border-border bg-panel p-4">
      <h2 className="text-xl font-semibold">Reader chapter #{params.id}</h2>
      <p className="mt-2">Имитация скролла:</p>
      <input type="range" min={0} max={100} value={scroll} onChange={(e) => setScroll(Number(e.target.value))} />
      <p>Scroll: {scroll}%</p>
      <input type="number" value={timeSpent} onChange={(e) => setTimeSpent(Number(e.target.value))} className="rounded bg-slate-800 p-1" />
      <p>Time spent sec</p>
      <button className="mt-2 rounded bg-accent px-3 py-1" onClick={complete}>
        Complete
      </button>
      {message && <p className="mt-2">{message}</p>}
    </div>
  );
}
