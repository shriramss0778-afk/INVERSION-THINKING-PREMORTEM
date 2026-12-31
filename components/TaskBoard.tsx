'use client';

/**
 * COPYVERSE Actions execution center · Table & Kanban Board views.
 * Persists status changes, additions, and deletions to SQLite via /api/agents/work;
 * a 6s poll reconciles server state. Optimistic on user action.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGrid, List, Plus, Search, Trash2, User, X } from 'lucide-react';
import { SlabCard } from '@/components/slab';
import type { AgentTask } from '@/lib/schemas';

type ExtendedStatus = AgentTask['status'] | 'blocked';
type Priority = 'critical' | 'high' | 'medium' | 'low';
type Improvement = 'improved' | 'declined' | 'no_change' | 'not_yet_measured';

interface ActionMeta {
  priority: Priority;
  improved: Improvement;
  description: string;
  dueDate: string;
  evidence: string;
  relatedContent: string;
  expectedOutcome: string;
  comments: string[];
  history: string[];
}

const COPYVERSE_AGENTS = [
  'COPYVERSE Conductor',
  'Content Strategist',
  'Hook Analyst',
  'Reel Intelligence Agent',
  'Copywriting Agent',
  'Competitor Intelligence Agent',
  'Audience Intelligence Agent',
  'Experiment Analyst',
  'Knowledge Graph Agent',
] as const;

const DEFAULT_META_BY_INDEX: ActionMeta[] = [
  {
    priority: 'critical',
    improved: 'not_yet_measured',
    description: 'Rewrite the opening 2 seconds of Post #28 with a pattern-interrupt visual and contrarian hook.',
    dueDate: '2026-12-31',
    evidence: '3-second hold rate dropped to 19% on Post #28.',
    relatedContent: 'Post #28 · B2B Hook Breakdown',
    expectedOutcome: 'Lift 3-second hold rate above 35%.',
    comments: ['Hook Analyst flagged weak opening frame.'],
    history: ['Created by COPYVERSE Conductor'],
  },
  {
    priority: 'high',
    improved: 'not_yet_measured',
    description: 'Swap passive "Save this" CTA for direct "DM AUDIT" keyword trigger.',
    dueDate: '2026-12-31',
    evidence: 'DM keyword CTAs convert 3.4x higher to qualified leads.',
    relatedContent: 'Reel #14 · Funnel Teardown',
    expectedOutcome: 'Increase qualified DM replies by 25%.',
    comments: ['Copywriting Agent drafted 3 CTA variants.'],
    history: ['Moved to In Progress'],
  },
  {
    priority: 'high',
    improved: 'not_yet_measured',
    description: 'Add a 1-question ICP qualifier to the automated DM reply flow.',
    dueDate: '2027-01-02',
    evidence: '42% of recent DM leads were outside target revenue band.',
    relatedContent: 'DM Automation · Audit Flow',
    expectedOutcome: 'Filter out non-ICP leads before calendar booking.',
    comments: [],
    history: ['Assigned to Audience Intelligence Agent'],
  },
  {
    priority: 'medium',
    improved: 'improved',
    description: 'Batch-film 4 B2B teardown Reels focusing on retention curves.',
    dueDate: '2026-12-29',
    evidence: 'Average watch time rose from 14s to 24s.',
    relatedContent: 'Reels #21-#24 · B2B Teardowns',
    expectedOutcome: 'Maintain 4x/week Reel cadence.',
    comments: ['Reel Intelligence Agent confirmed retention lift.'],
    history: ['Completed and verified'],
  },
  {
    priority: 'low',
    improved: 'improved',
    description: 'Audit top 5 hooks from @growthlab.ig for structural patterns.',
    dueDate: '2026-12-28',
    evidence: 'Extracted 5 reusable hook templates into Knowledge Graph.',
    relatedContent: 'Competitor Benchmark · @growthlab.ig',
    expectedOutcome: 'Feed winning hook structures into Content Strategist.',
    comments: [],
    history: ['Completed and synced to Knowledge Graph'],
  },
];

const COLUMNS: { status: ExtendedStatus; label: string; tone: string }[] = [
  { status: 'open', label: 'To Do', tone: 'var(--text-3)' },
  { status: 'doing', label: 'In Progress', tone: 'var(--warn)' },
  { status: 'review', label: 'In Review', tone: 'var(--accent)' },
  { status: 'done', label: 'Done', tone: 'var(--ok)' },
  { status: 'blocked', label: 'Blocked', tone: 'var(--err)' },
];

const PRIORITY_ORDER: Record<Priority, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const PRIORITY_TONE: Record<Priority, string> = {
  critical: 'var(--err)',
  high: 'var(--warn)',
  medium: 'var(--accent)',
  low: 'var(--text-3)',
};

const IMPROVED_LABEL: Record<Improvement, string> = {
  improved: 'Improved',
  declined: 'Declined',
  no_change: 'No Change',
  not_yet_measured: 'Not Yet Measured',
};

const ADVANCE: Partial<Record<ExtendedStatus, ExtendedStatus>> = {
  open: 'doing',
  doing: 'review',
  review: 'done',
};

export function TaskBoard({
  initialTasks,
  agentNames,
  i = 8,
}: {
  initialTasks: AgentTask[];
  agentNames: Record<string, string>;
  i?: number;
}) {
  const [tasks, setTasks] = useState<(AgentTask & { status: ExtendedStatus })[]>(initialTasks);
  const [metaMap, setMetaMap] = useState<Record<string, ActionMeta>>(() => {
    const init: Record<string, ActionMeta> = {};
    initialTasks.forEach((t, idx) => {
      init[t.id] = DEFAULT_META_BY_INDEX[idx] ?? {
        priority: 'medium',
        improved: t.status === 'done' ? 'improved' : 'not_yet_measured',
        description: '',
        dueDate: '',
        evidence: '',
        relatedContent: '',
        expectedOutcome: '',
        comments: [],
        history: [`Created (${t.status})`],
      };
    });
    return init;
  });

  const [view, setView] = useState<'table' | 'board'>('table');
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('high');
  const [newAgent, setNewAgent] = useState<string>(COPYVERSE_AGENTS[0]);
  const [adding, setAdding] = useState(false);

  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<ExtendedStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'title' | 'status'>('priority');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<ExtendedStatus | null>(null);
  const pending = useRef(0);

  useEffect(() => {
    const id = setInterval(async () => {
      if (pending.current > 0) return;
      try {
        const res = await fetch('/api/agents/work');
        if (!res.ok) return;
        const body = (await res.json()) as { tasks?: AgentTask[] };
        if (Array.isArray(body.tasks)) setTasks(body.tasks);
      } catch {
        /* keep last good state */
      }
    }, 6000);
    return () => clearInterval(id);
  }, []);

  const getMeta = (id: string): ActionMeta =>
    metaMap[id] ?? {
      priority: 'medium',
      improved: 'not_yet_measured',
      description: '',
      dueDate: '',
      evidence: '',
      relatedContent: '',
      expectedOutcome: '',
      comments: [],
      history: [],
    };

  const updateMeta = (id: string, patch: Partial<ActionMeta>) => {
    setMetaMap((prev) => ({
      ...prev,
      [id]: { ...getMeta(id), ...patch },
    }));
  };

  const move = async (id: string, status: ExtendedStatus) => {
    const cur = tasks.find((t) => t.id === id);
    if (!cur || cur.status === status) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    updateMeta(id, { history: [...getMeta(id).history, `Status -> ${status}`] });
    pending.current += 1;
    try {
      await fetch('/api/agents/work', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'task', id, status }),
      });
    } catch {
      /* poll reconciles */
    } finally {
      pending.current -= 1;
    }
  };

  const addAction = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title || adding) return;
    setAdding(true);
    pending.current += 1;
    try {
      const res = await fetch('/api/agents/work', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'task', agentId: newAgent, title }),
      });
      const body = (await res.json()) as { task?: AgentTask };
      if (res.ok && body.task) {
        setTasks((prev) => [body.task!, ...prev]);
        setMetaMap((prev) => ({
          ...prev,
          [body.task!.id]: {
            priority: newPriority,
            improved: 'not_yet_measured',
            description: '',
            dueDate: '',
            evidence: '',
            relatedContent: '',
            expectedOutcome: '',
            comments: [],
            history: [`Assigned to ${newAgent}`],
          },
        }));
        setNewTitle('');
      }
    } finally {
      pending.current -= 1;
      setAdding(false);
    }
  };

  const deleteAction = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (selectedId === id) setSelectedId(null);
    setConfirmDeleteId(null);
    pending.current += 1;
    try {
      await fetch('/api/agents/work', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'task', id }),
      });
    } finally {
      pending.current -= 1;
    }
  };

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) => {
        const m = getMeta(t.id);
        if (q && !t.title.toLowerCase().includes(q) && !m.description.toLowerCase().includes(q)) return false;
        if (filterPriority !== 'all' && m.priority !== filterPriority) return false;
        if (filterStatus !== 'all' && t.status !== filterStatus) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') return PRIORITY_ORDER[getMeta(a.id).priority] - PRIORITY_ORDER[getMeta(b.id).priority];
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return a.status.localeCompare(b.status);
      });
  }, [tasks, metaMap, search, filterPriority, filterStatus, sortBy]);

  const selectedTask = selectedId ? tasks.find((t) => t.id === selectedId) ?? null : null;
  const selectedMeta = selectedTask ? getMeta(selectedTask.id) : null;

  return (
    <SlabCard
      i={i}
      className="mt-6"
      title="Actions"
      sub={filteredTasks.length}
      action={
        <div className="flex items-center gap-1 rounded-ctl border border-os-border bg-os-bg p-0.5">
          <button
            type="button"
            onClick={() => setView('table')}
            className={`flex items-center gap-1.5 rounded-ctl px-2.5 py-1 text-[11px] font-medium transition ${
              view === 'table' ? 'bg-os-surface text-os-text' : 'text-os-dim hover:text-os-text'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setView('board')}
            className={`flex items-center gap-1.5 rounded-ctl px-2.5 py-1 text-[11px] font-medium transition ${
              view === 'board' ? 'bg-os-surface text-os-text' : 'text-os-dim hover:text-os-text'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Board
          </button>
        </div>
      }
    >
      {/* Add Action + Search/Filter bar */}
      <div className="space-y-3 border-b border-os-border px-6 pb-4 pt-3">
        <form onSubmit={addAction} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New action title..."
            className="min-w-[220px] flex-1 rounded-ctl border border-os-border bg-os-bg px-3 py-1.5 text-xs text-os-text placeholder:text-os-dim focus:border-os-border-bright focus:outline-none"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as Priority)}
            aria-label="New action priority"
            className="rounded-ctl border border-os-border bg-os-bg px-2.5 py-1.5 text-xs text-os-muted"
          >
            <option value="critical">critical</option>
            <option value="high">high</option>
            <option value="medium">medium</option>
            <option value="low">low</option>
          </select>
          <select
            value={newAgent}
            onChange={(e) => setNewAgent(e.target.value)}
            aria-label="Assign agent"
            className="rounded-ctl border border-os-border bg-os-bg px-2.5 py-1.5 text-xs text-os-muted"
          >
            {COPYVERSE_AGENTS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={adding || !newTitle.trim()}
            className="flex items-center gap-1.5 rounded-ctl border border-os-border-bright bg-os-surface px-3 py-1.5 text-xs font-medium text-os-text hover:bg-os-raised disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Action
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-os-dim" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actions..."
              className="w-full rounded-ctl border border-os-border bg-os-bg py-1.5 pl-8 pr-3 text-xs text-os-text placeholder:text-os-dim focus:border-os-border-bright focus:outline-none"
            />
          </div>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as Priority | 'all')}
            aria-label="Filter by priority"
            className="rounded-ctl border border-os-border bg-os-bg px-2.5 py-1.5 text-xs text-os-muted"
          >
            <option value="all">All priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as ExtendedStatus | 'all')}
            aria-label="Filter by status"
            className="rounded-ctl border border-os-border bg-os-bg px-2.5 py-1.5 text-xs text-os-muted"
          >
            <option value="all">All statuses</option>
            {COLUMNS.map((c) => (
              <option key={c.status} value={c.status}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'priority' | 'title' | 'status')}
            aria-label="Sort actions"
            className="rounded-ctl border border-os-border bg-os-bg px-2.5 py-1.5 text-xs text-os-muted"
          >
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title</option>
            <option value="status">Sort: Status</option>
          </select>
        </div>
      </div>

      {view === 'table' ? (
        <div className="overflow-x-auto px-6 pb-6 pt-3">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-os-border font-mono text-[10px] uppercase tracking-[0.14em] text-os-dim">
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Priority</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Improved?</th>
                <th className="py-2 pr-4">Agent</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-os-border">
              {filteredTasks.map((t) => {
                const m = getMeta(t.id);
                return (
                  <tr key={t.id} className="group hover:bg-os-bg/60">
                    <td className="py-2.5 pr-4">
                      <button
                        type="button"
                        onClick={() => setSelectedId(t.id)}
                        className="text-left font-medium text-os-text hover:underline"
                      >
                        {t.title}
                      </button>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[11px]" style={{ color: PRIORITY_TONE[m.priority] }}>
                      {m.priority}
                    </td>
                    <td className="py-2.5 pr-4">
                      <select
                        value={t.status}
                        onChange={(e) => move(t.id, e.target.value as ExtendedStatus)}
                        aria-label={`Status for ${t.title}`}
                        className="rounded-ctl border border-os-border bg-os-bg px-2 py-1 font-mono text-[11px] text-os-text"
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.status} value={c.status}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 pr-4">
                      <select
                        value={m.improved}
                        onChange={(e) => updateMeta(t.id, { improved: e.target.value as Improvement })}
                        aria-label={`Improvement for ${t.title}`}
                        className="rounded-ctl border border-os-border bg-os-bg px-2 py-1 text-[11px] text-os-muted"
                      >
                        <option value="improved">Improved</option>
                        <option value="declined">Declined</option>
                        <option value="no_change">No Change</option>
                        <option value="not_yet_measured">Not Yet Measured</option>
                      </select>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-os-dim">
                      {agentNames[t.agentId] ?? t.agentId}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(t.id)}
                        aria-label={`Delete ${t.title}`}
                        className="rounded-ctl p-1 text-os-dim hover:bg-os-surface hover:text-os-err"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-os-dim">
                    No matching actions.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 px-6 pb-6 pt-4 md:grid-cols-2 xl:grid-cols-5">
          {COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.status);
            const over = overCol === col.status;
            return (
              <div
                key={col.status}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverCol(col.status);
                }}
                onDragLeave={() => setOverCol((c) => (c === col.status ? null : c))}
                onDrop={(e) => {
                  e.preventDefault();
                  setOverCol(null);
                  if (dragId) move(dragId, col.status);
                  setDragId(null);
                }}
                className={`flex min-h-[140px] flex-col gap-2 rounded-panel border bg-os-bg p-3 transition-[border-color] ${
                  over ? 'border-os-accent' : 'border-os-border'
                }`}
              >
                <div className="flex items-center justify-between px-1 pb-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: col.tone }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: col.tone }} />
                    {col.label}
                  </div>
                  <span className="font-mono text-[10px] text-os-dim">{colTasks.length}</span>
                </div>

                {colTasks.map((t) => {
                  const next = ADVANCE[t.status];
                  const m = getMeta(t.id);
                  return (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={() => setDragId(t.id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverCol(null);
                      }}
                      className={`group rounded-ctl border border-os-border bg-os-surface p-2.5 text-xs ${
                        dragId === t.id ? 'opacity-40' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(t.id)}
                        className="text-left leading-snug text-os-text hover:underline"
                      >
                        {t.title}
                      </button>
                      <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-os-dim">
                        <span className="flex items-center gap-1 truncate">
                          <User className="h-2.5 w-2.5 shrink-0" />
                          {agentNames[t.agentId] ?? t.agentId}
                        </span>
                        <span style={{ color: PRIORITY_TONE[m.priority] }}>{m.priority}</span>
                        {next && (
                          <button
                            type="button"
                            onClick={() => move(t.id, next)}
                            aria-label={`Advance ${t.title}`}
                            className="rounded px-1.5 py-0.5 text-os-muted hover:bg-os-raised hover:text-os-text"
                          >
                            ▸
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {/* Action Details Drawer */}
      {selectedTask && selectedMeta && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={() => setSelectedId(null)}>
          <div
            className="flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto border-l border-os-border bg-os-surface p-6 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-os-text">{selectedTask.title}</h3>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close details"
                className="rounded-ctl p-1 text-os-dim hover:bg-os-raised hover:text-os-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="font-mono text-[10px] uppercase text-os-dim">Priority</div>
                <div className="mt-1 font-mono" style={{ color: PRIORITY_TONE[selectedMeta.priority] }}>
                  {selectedMeta.priority}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-os-dim">Improved?</div>
                <div className="mt-1 text-os-text">{IMPROVED_LABEL[selectedMeta.improved]}</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-os-dim">Assigned Agent</div>
                <div className="mt-1 text-os-text">{agentNames[selectedTask.agentId] ?? selectedTask.agentId}</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-os-dim">Due Date</div>
                <div className="mt-1 text-os-text">{selectedMeta.dueDate || '—'}</div>
              </div>
            </div>

            <div>
              <div className="font-mono text-[10px] uppercase text-os-dim">Description</div>
              <p className="mt-1 text-os-muted">{selectedMeta.description || 'No description yet.'}</p>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-os-dim">Supporting Evidence</div>
              <p className="mt-1 text-os-muted">{selectedMeta.evidence || '—'}</p>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-os-dim">Related Instagram Content</div>
              <p className="mt-1 text-os-muted">{selectedMeta.relatedContent || '—'}</p>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-os-dim">Expected Outcome</div>
              <p className="mt-1 text-os-muted">{selectedMeta.expectedOutcome || '—'}</p>
            </div>

            <div>
              <div className="font-mono text-[10px] uppercase text-os-dim">Comments</div>
              <ul className="mt-1 space-y-1 text-os-muted">
                {selectedMeta.comments.map((c, idx) => (
                  <li key={idx} className="rounded-ctl border border-os-border bg-os-bg px-2.5 py-1.5">
                    {c}
                  </li>
                ))}
              </ul>
              <form
                className="mt-2 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const c = commentInput.trim();
                  if (!c) return;
                  updateMeta(selectedTask.id, { comments: [...selectedMeta.comments, c] });
                  setCommentInput('');
                }}
              >
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add comment..."
                  className="flex-1 rounded-ctl border border-os-border bg-os-bg px-2.5 py-1 text-xs text-os-text"
                />
                <button type="submit" className="rounded-ctl border border-os-border px-2.5 py-1 text-xs text-os-text">
                  Post
                </button>
              </form>
            </div>

            <div>
              <div className="font-mono text-[10px] uppercase text-os-dim">Execution History</div>
              <ul className="mt-1 space-y-1 font-mono text-[11px] text-os-dim">
                {selectedMeta.history.map((h, idx) => (
                  <li key={idx}>• {h}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-panel border border-os-border bg-os-surface p-5 text-xs">
            <div className="text-sm font-semibold text-os-text">Delete action?</div>
            <p className="mt-1.5 text-os-muted">This permanently removes the action from the database.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-ctl border border-os-border px-3 py-1.5 text-os-muted hover:text-os-text"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteAction(confirmDeleteId)}
                className="rounded-ctl border border-os-err bg-os-err/20 px-3 py-1.5 font-medium text-os-err"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </SlabCard>
  );
}
