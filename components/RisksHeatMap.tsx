'use client';

import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { SlabCard } from '@/components/slab';

type RiskStatus = 'open' | 'mitigating' | 'closed';

interface RiskItem {
  id: string;
  title: string;
  l: number;
  i: number;
  status: RiskStatus;
}

const INITIAL_RISKS: RiskItem[] = [
  { id: 'r-1', title: 'Vanity Views Without DM Conversion', l: 4, i: 5, status: 'mitigating' },
  { id: 'r-2', title: 'High 3-Second Skip Rate on Talking-Head Reels', l: 4, i: 4, status: 'mitigating' },
  { id: 'r-3', title: 'Freebie-Seeker DM Flood Diluting Pipeline', l: 4, i: 4, status: 'open' },
  { id: 'r-4', title: 'Inconsistent Posting Cadence (<3x/wk)', l: 3, i: 4, status: 'open' },
  { id: 'r-5', title: 'Single-Offer Dependency on DM Audit', l: 2, i: 4, status: 'open' },
];

export function RisksHeatMap() {
  const [risks, setRisks] = useState<RiskItem[]>(INITIAL_RISKS);
  const [title, setTitle] = useState('');
  const [l, setL] = useState(3);
  const [iVal, setIVal] = useState(3);

  const addRisk = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setRisks((prev) => [{ id: `r-${Date.now()}`, title: t, l, i: iVal, status: 'open' }, ...prev]);
    setTitle('');
  };

  const gridCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of risks) {
      const key = `${r.l}-${r.i}`;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [risks]);

  return (
    <div className="space-y-6">
      <SlabCard i={1} title="Add Risk">
        <form onSubmit={addRisk} className="flex flex-wrap items-center gap-2 px-6 pb-5 pt-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New risk title..."
            className="min-w-[220px] flex-1 rounded-ctl border border-os-border bg-os-bg px-3 py-1.5 text-xs text-os-text placeholder:text-os-dim focus:border-os-border-bright focus:outline-none"
          />
          <label className="flex items-center gap-1.5 rounded-ctl border border-os-border bg-os-bg px-2.5 py-1.5 font-mono text-xs text-os-muted">
            L:
            <select
              value={l}
              onChange={(e) => setL(Number(e.target.value))}
              className="bg-transparent text-os-text focus:outline-none"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1.5 rounded-ctl border border-os-border bg-os-bg px-2.5 py-1.5 font-mono text-xs text-os-muted">
            I:
            <select
              value={iVal}
              onChange={(e) => setIVal(Number(e.target.value))}
              className="bg-transparent text-os-text focus:outline-none"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={!title.trim()}
            className="flex items-center gap-1.5 rounded-ctl border border-os-border-bright bg-os-surface px-3 py-1.5 text-xs font-medium text-os-text hover:bg-os-raised disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Risk
          </button>
        </form>
      </SlabCard>

      <SlabCard i={2} title="5×5 HEAT MAP (LIKELIHOOD × IMPACT)">
        <div className="px-6 pb-6 pt-3">
          <div className="grid max-w-xs grid-cols-5 gap-1.5">
            {[5, 4, 3, 2, 1].map((rowL) =>
              [1, 2, 3, 4, 5].map((colI) => {
                const count = gridCounts[`${rowL}-${colI}`] ?? 0;
                const score = rowL * colI;
                const tone =
                  score >= 15
                    ? 'border-os-err/50 bg-os-err/15 text-os-err'
                    : score >= 8
                      ? 'border-os-warn/50 bg-os-warn/15 text-os-warn'
                      : 'border-os-border bg-os-bg text-os-dim';
                return (
                  <div
                    key={`${rowL}-${colI}`}
                    title={`L:${rowL} × I:${colI} = ${score}`}
                    className={`flex h-10 items-center justify-center rounded-ctl border font-mono text-xs ${tone}`}
                  >
                    {count > 0 ? count : '·'}
                  </div>
                );
              }),
            )}
          </div>
        </div>
      </SlabCard>

      <SlabCard i={3} title="Risks" sub={risks.length}>
        <div className="overflow-x-auto px-6 pb-6 pt-3">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-os-border font-mono text-[10px] uppercase tracking-[0.14em] text-os-dim">
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">L</th>
                <th className="py-2 pr-4">I</th>
                <th className="py-2 pr-4">Score</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-os-border">
              {risks.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-4 font-medium text-os-text">{r.title}</td>
                  <td className="py-2.5 pr-4 font-mono text-[11px] text-os-muted">{r.l}</td>
                  <td className="py-2.5 pr-4 font-mono text-[11px] text-os-muted">{r.i}</td>
                  <td className="py-2.5 pr-4 font-mono text-[11px] text-os-text">{r.l * r.i}</td>
                  <td className="py-2.5">
                    <select
                      value={r.status}
                      onChange={(e) =>
                        setRisks((prev) =>
                          prev.map((item) => (item.id === r.id ? { ...item, status: e.target.value as RiskStatus } : item)),
                        )
                      }
                      className="rounded-ctl border border-os-border bg-os-bg px-2 py-1 font-mono text-[11px] text-os-muted"
                    >
                      <option value="open">open</option>
                      <option value="mitigating">mitigating</option>
                      <option value="closed">closed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SlabCard>
    </div>
  );
}
