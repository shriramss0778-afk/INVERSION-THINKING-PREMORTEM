'use client';

import { useMemo, useRef, useState } from 'react';
import { Plus, Upload, Search, X, BarChart3 } from 'lucide-react';
import { Slab, SlabTitle, SlabCard, Chip, PILL, PILL_ACCENT } from '@/components/slab';

export type IgPost = {
  id: string;
  date: string;
  title: string;
  format: 'reel' | 'carousel' | 'static';
  pillar: string;
  views: number;
  skipPct: number;
  saves: number;
  dms: number;
  leads: number;
  rev: number;
  analysis?: string;
  risk?: string;
  action?: string;
  result?: string;
};

const INITIAL_POSTS: IgPost[] = [
  { id: 'demo-post-1', date: '2026-12-15', title: 'B2B Hook Teardown #1', format: 'reel', pillar: 'Hook Teardowns', views: 4800, skipPct: 27.5, saves: 95, dms: 8, leads: 3, rev: 490 },
  { id: 'demo-post-2', date: '2026-12-16', title: 'B2B Hook Teardown #2', format: 'reel', pillar: 'DM Conversion', views: 5100, skipPct: 27.5, saves: 95, dms: 8, leads: 3, rev: 490 },
  { id: 'demo-post-3', date: '2026-12-17', title: 'B2B Hook Teardown #3', format: 'reel', pillar: 'Founder Systems', views: 5400, skipPct: 27.5, saves: 95, dms: 8, leads: 3, rev: 490 },
  { id: 'demo-post-4', date: '2026-12-18', title: 'B2B Hook Teardown #4', format: 'reel', pillar: 'Hook Teardowns', views: 5700, skipPct: 27.5, saves: 95, dms: 8, leads: 3, rev: 0 },
  { id: 'demo-post-5', date: '2026-12-19', title: 'B2B Hook Teardown #5', format: 'reel', pillar: 'DM Conversion', views: 6000, skipPct: 27.5, saves: 95, dms: 8, leads: 3, rev: 0 },
  { id: 'demo-post-6', date: '2026-12-20', title: 'B2B Hook Teardown #6', format: 'reel', pillar: 'Founder Systems', views: 6300, skipPct: 27.5, saves: 95, dms: 8, leads: 3, rev: 0 },
  { id: 'demo-post-7', date: '2026-12-21', title: 'B2B Hook Teardown #7', format: 'reel', pillar: 'Hook Teardowns', views: 6600, skipPct: 27.5, saves: 95, dms: 8, leads: 3, rev: 0 },
  { id: 'demo-post-8', date: '2026-12-22', title: 'Why Your Content Strategy Needs Patience (High Skip Rate)', format: 'reel', pillar: 'DM Conversion', views: 1120, skipPct: 68.4, saves: 95, dms: 8, leads: 3, rev: 0 },
  { id: 'demo-post-9', date: '2026-12-23', title: '3 AI Prompts Every Creator Uses (High Views, 0 DMs)', format: 'reel', pillar: 'Founder Systems', views: 38400, skipPct: 27.5, saves: 1120, dms: 0, leads: 0, rev: 0 },
  { id: 'demo-post-10', date: '2026-12-24', title: 'Free Notion Template (DMs, 0 Qualified Leads)', format: 'reel', pillar: 'Hook Teardowns', views: 7500, skipPct: 27.5, saves: 95, dms: 34, leads: 0, rev: 0 },
];

export function InstagramIntelligence() {
  const [posts, setPosts] = useState<IgPost[]>(INITIAL_POSTS);
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>('demo-post-1');
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPillar, setNewPillar] = useState('Hook Teardowns');
  const [newFormat, setNewFormat] = useState<'reel' | 'carousel' | 'static'>('reel');
  const [newViews, setNewViews] = useState('5000');
  const [editingTrail, setEditingTrail] = useState<{ field: 'analysis' | 'risk' | 'action' | 'result'; value: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (formatFilter !== 'all' && p.format !== formatFilter) return false;
      if (!q) return true;
      return p.title.toLowerCase().includes(q) || p.pillar.toLowerCase().includes(q);
    });
  }, [posts, query, formatFilter]);

  const selected = useMemo(
    () => posts.find((p) => p.id === selectedId) ?? null,
    [posts, selectedId],
  );

  const comparableEarlier = useMemo(() => {
    if (!selected) return 0;
    return posts.filter(
      (p) => p.format === selected.format && p.date < selected.date,
    ).length;
  }, [posts, selected]);

  const maxViews = useMemo(
    () => Math.max(1, ...filtered.map((p) => p.views)),
    [filtered],
  );

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const next: IgPost = {
      id: `demo-post-${posts.length + 1}`,
      date: new Date().toISOString().slice(0, 10),
      title: newTitle.trim(),
      format: newFormat,
      pillar: newPillar.trim() || 'Hook Teardowns',
      views: Math.max(0, Number(newViews) || 0),
      skipPct: 27.5,
      saves: 0,
      dms: 0,
      leads: 0,
      rev: 0,
    };
    setPosts((prev) => [...prev, next]);
    setSelectedId(next.id);
    setNewTitle('');
    setShowAdd(false);
  };

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return;
      const imported: IgPost[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        if (cols.length < 4) continue;
        imported.push({
          id: `csv-post-${Date.now()}-${i}`,
          date: cols[0] || new Date().toISOString().slice(0, 10),
          title: cols[1] || `Imported Post ${i}`,
          format: (cols[2] as IgPost['format']) || 'reel',
          pillar: cols[3] || 'Hook Teardowns',
          views: Number(cols[4]) || 0,
          skipPct: Number(String(cols[5] || '0').replace('%', '')) || 0,
          saves: Number(cols[6]) || 0,
          dms: Number(cols[7]) || 0,
          leads: Number(cols[8]) || 0,
          rev: Number(String(cols[9] || '0').replace('$', '')) || 0,
        });
      }
      if (imported.length > 0) {
        setPosts((prev) => [...prev, ...imported]);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const saveTrailField = () => {
    if (!selected || !editingTrail) return;
    const { field, value } = editingTrail;
    setPosts((prev) =>
      prev.map((p) => (p.id === selected.id ? { ...p, [field]: value.trim() || undefined } : p)),
    );
    setEditingTrail(null);
  };

  return (
    <Slab>
      <SlabTitle
        eyebrow="intelligence"
        title="Instagram Intelligence"
        right={
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="pressable inline-flex items-center gap-1.5 rounded-ctl border border-os-border bg-os-surface px-3 py-1.5 font-mono text-[11px] font-medium text-os-text hover:border-os-border-strong"
            >
              <Upload className="h-3.5 w-3.5" />
              Import CSV
            </button>
            <button
              type="button"
              onClick={() => setShowAdd((s) => !s)}
              className="pressable inline-flex items-center gap-1.5 rounded-ctl border border-[var(--accent-line)] bg-[var(--accent-soft)] px-3 py-1.5 font-mono text-[11px] font-medium text-os-accent"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Post
            </button>
          </div>
        }
      />

      {showAdd && (
        <SlabCard className="mt-4">
          <form onSubmit={handleAddPost} className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <input
              type="text"
              placeholder="Post title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="sm:col-span-2 rounded-ctl border border-os-border bg-os-bg px-3 py-1.5 text-[13px] text-os-text outline-none focus:border-[var(--accent-line)]"
              required
            />
            <input
              type="text"
              placeholder="Pillar"
              value={newPillar}
              onChange={(e) => setNewPillar(e.target.value)}
              className="rounded-ctl border border-os-border bg-os-bg px-3 py-1.5 text-[13px] text-os-text outline-none focus:border-[var(--accent-line)]"
            />
            <select
              value={newFormat}
              onChange={(e) => setNewFormat(e.target.value as IgPost['format'])}
              className="rounded-ctl border border-os-border bg-os-bg px-3 py-1.5 text-[13px] text-os-text outline-none"
            >
              <option value="reel">reel</option>
              <option value="carousel">carousel</option>
              <option value="static">static</option>
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Views"
                value={newViews}
                onChange={(e) => setNewViews(e.target.value)}
                className="w-full rounded-ctl border border-os-border bg-os-bg px-3 py-1.5 text-[13px] text-os-text outline-none"
              />
              <button
                type="submit"
                className="rounded-ctl border border-[var(--accent-line)] bg-[var(--accent-soft)] px-3 py-1.5 font-mono text-[11px] font-medium text-os-accent"
              >
                Save
              </button>
            </div>
          </form>
        </SlabCard>
      )}

      {/* Search & Format Filter */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-os-dim" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts or pillars..."
            className="w-full rounded-ctl border border-os-border bg-os-surface pl-8 pr-3 py-1.5 text-[13px] text-os-text placeholder:text-os-dim outline-none focus:border-[var(--accent-line)]"
          />
        </div>
        <select
          value={formatFilter}
          onChange={(e) => setFormatFilter(e.target.value)}
          className="rounded-ctl border border-os-border bg-os-surface px-3 py-1.5 font-mono text-[11px] text-os-text outline-none"
        >
          <option value="all">All formats</option>
          <option value="reel">reel</option>
          <option value="carousel">carousel</option>
          <option value="static">static</option>
        </select>
      </div>

      {/* Views Bar Chart */}
      <SlabCard className="mt-4 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-os-dim">
            <BarChart3 className="h-3.5 w-3.5 text-os-accent" />
            Views Distribution ({filtered.length} posts)
          </div>
          <span className="font-mono text-[10px] text-os-muted">
            Click a bar or row to inspect
          </span>
        </div>
        <div className="flex h-28 items-end gap-2">
          {filtered.map((p) => {
            const pct = Math.max(6, Math.round((p.views / maxViews) * 100));
            const isSel = p.id === selectedId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                title={`${p.title} — ${p.views.toLocaleString()} views`}
                className="group flex flex-1 flex-col items-center gap-1"
              >
                <div className="flex h-20 w-full items-end">
                  <div
                    className={`w-full rounded-t-sm transition-all ${
                      isSel
                        ? 'bg-os-accent'
                        : 'bg-[var(--accent-soft)] group-hover:bg-[var(--accent-line)]'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="font-mono text-[9px] text-os-dim">
                  {p.date.slice(5)}
                </span>
              </button>
            );
          })}
        </div>
      </SlabCard>

      {/* Main Stack: Full-width Table + Detail Glassy Box */}
      <div className="mt-4 flex flex-col gap-4">
        <SlabCard className="overflow-x-auto p-5">
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-os-border font-mono text-[10px] uppercase tracking-[0.12em] text-os-dim">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Post</th>
                <th className="py-2 pr-3">Format</th>
                <th className="py-2 pr-3">Pillar</th>
                <th className="py-2 pr-3 text-right">Views</th>
                <th className="py-2 pr-3 text-right">Skip %</th>
                <th className="py-2 pr-3 text-right">Saves</th>
                <th className="py-2 pr-3 text-right">DMs</th>
                <th className="py-2 pr-3 text-right">Leads</th>
                <th className="py-2 text-right">Rev</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const active = p.id === selectedId;
                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`cursor-pointer border-b border-os-border/60 transition-colors ${
                      active ? 'bg-[var(--accent-soft)]' : 'hover:bg-os-surface-2/60'
                    }`}
                  >
                    <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-[11px] text-os-muted">{p.date}</td>
                    <td className="py-2.5 pr-3 font-medium text-os-text">{p.title}</td>
                    <td className="py-2.5 pr-3">
                      <span className={PILL}>{p.format}</span>
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-os-muted">{p.pillar}</td>
                    <td className="py-2.5 pr-3 text-right font-mono">{p.views.toLocaleString()}</td>
                    <td className={`py-2.5 pr-3 text-right font-mono ${p.skipPct > 50 ? 'text-amber-500' : ''}`}>
                      {p.skipPct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono">{p.saves.toLocaleString()}</td>
                    <td className="py-2.5 pr-3 text-right font-mono">{p.dms}</td>
                    <td className="py-2.5 pr-3 text-right font-mono">{p.leads}</td>
                    <td className="py-2.5 text-right font-mono">${p.rev.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </SlabCard>

        {selected && (
          <SlabCard className="flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <span className={PILL_ACCENT}>
                {selected.format} · {selected.pillar}
              </span>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex items-center gap-1 rounded-ctl border border-os-border px-2 py-1 font-mono text-[10px] text-os-muted hover:text-os-text"
              >
                <X className="h-3 w-3" />
                Close
              </button>
            </div>

            <div>
              <h3 className="text-[16px] font-semibold text-os-text">{selected.title}</h3>
              <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] text-os-muted">
                <span>Comparable earlier {selected.format}s: {comparableEarlier}</span>
                <Chip tone={comparableEarlier < 5 ? 'warn' : 'ok'}>
                  {comparableEarlier < 5 ? 'insufficient data' : 'sufficient data'}
                </Chip>
              </div>
            </div>

            <div className="rounded-ctl border border-os-border bg-os-bg/60 p-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-os-dim">OBSERVED</div>
              <p className="mt-1 text-[13px] text-os-text">
                {comparableEarlier < 5
                  ? `Only ${comparableEarlier} earlier comparable ${selected.format} posts available (minimum 5 required).`
                  : `${selected.views.toLocaleString()} views · ${selected.skipPct.toFixed(1)}% skip rate · ${selected.dms} DMs · ${selected.leads} leads.`}
              </p>
            </div>

            <div className="rounded-ctl border border-os-border bg-os-bg/60 p-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-os-dim">POSSIBLE EXPLANATION</div>
              <p className="mt-1 text-[13px] text-os-text">
                {comparableEarlier < 5
                  ? 'Collect at least 5 comparable posts of the same format before drawing conclusions.'
                  : selected.skipPct > 50
                    ? 'High early skip rate suggests the opening 3-second hook did not match viewer intent.'
                    : selected.dms === 0 && selected.views > 10000
                      ? 'Broad top-of-funnel reach without a clear DM call-to-action.'
                      : 'Performance aligns with baseline; test a stronger conversion CTA to lift qualified leads.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEditingTrail({ field: 'risk', value: selected.risk ?? '' })}
                className="rounded-ctl border border-os-border bg-os-surface px-2.5 py-1 font-mono text-[11px] text-os-text hover:border-os-border-strong"
              >
                + Risk
              </button>
              <button
                type="button"
                onClick={() => setEditingTrail({ field: 'action', value: selected.action ?? '' })}
                className="rounded-ctl border border-os-border bg-os-surface px-2.5 py-1 font-mono text-[11px] text-os-text hover:border-os-border-strong"
              >
                + Action
              </button>
              <button
                type="button"
                onClick={() => setEditingTrail({ field: 'result', value: selected.result ?? '' })}
                className="rounded-ctl border border-os-border bg-os-surface px-2.5 py-1 font-mono text-[11px] text-os-text hover:border-os-border-strong"
              >
                + Experiment
              </button>
            </div>

            {editingTrail && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingTrail.value}
                  onChange={(e) => setEditingTrail({ ...editingTrail, value: e.target.value })}
                  placeholder={`Add ${editingTrail.field} note...`}
                  className="flex-1 rounded-ctl border border-os-border bg-os-bg px-2.5 py-1 text-[12px] text-os-text outline-none focus:border-[var(--accent-line)]"
                />
                <button
                  type="button"
                  onClick={saveTrailField}
                  className="rounded-ctl border border-[var(--accent-line)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[11px] text-os-accent"
                >
                  Save
                </button>
              </div>
            )}

            <div className="border-t border-os-border pt-3">
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-os-dim">
                EVIDENCE TRAIL
              </div>
              <ol className="space-y-2 text-[12.5px]">
                <li className="flex items-center justify-between rounded-ctl border border-os-border/60 bg-os-bg/40 px-2.5 py-1.5">
                  <div>
                    <span className="font-mono text-[11px] text-os-dim">1. Source </span>
                    <span className="text-os-text">Viewing post ({selected.id})</span>
                  </div>
                  <span className={PILL_ACCENT}>Current</span>
                </li>
                {(
                  [
                    ['2. Analysis', 'analysis', selected.analysis, 'Missing analysis link'],
                    ['3. Risk', 'risk', selected.risk, 'Missing risk link'],
                    ['4. Action', 'action', selected.action, 'Missing action link'],
                    ['5. Result', 'result', selected.result, 'Missing result link'],
                  ] as const
                ).map(([label, field, val, fallback]) => (
                  <li
                    key={field}
                    className="flex items-center justify-between rounded-ctl border border-os-border/60 bg-os-bg/40 px-2.5 py-1.5"
                  >
                    <div>
                      <span className="font-mono text-[11px] text-os-dim">{label} </span>
                      <span className={val ? 'text-os-text' : 'text-os-muted'}>
                        {val ?? fallback}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingTrail({ field, value: val ?? '' })}
                      className="font-mono text-[10px] text-os-accent hover:underline"
                    >
                      + Add
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </SlabCard>
        )}
      </div>
    </Slab>
  );
}
