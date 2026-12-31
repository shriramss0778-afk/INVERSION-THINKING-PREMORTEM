'use client';

import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Slab, SlabTitle, SlabCard, PILL } from '@/components/slab';

type ReportTab = 'weekly' | 'inversion';

function MetricGrid({ items }: { items: { label: string; value?: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-ctl border border-os-border bg-os-bg px-3 py-2.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">{item.label}</div>
          <div className="mt-1 text-sm font-semibold text-os-text">{item.value ?? '—'}</div>
        </div>
      ))}
    </div>
  );
}

export function ReportsView() {
  const [tab, setTab] = useState<ReportTab>('weekly');

  const exportMarkdown = () => {
    const md =
      tab === 'weekly'
        ? `# Weekly Review — Funnel & Planted Problems\n\nReporting period: Last 7 days\nReport status: Awaiting connected data\n\n## Next Week's Priorities\n- Improve content-to-profile conversion.\n- Identify stronger audience pain points.\n- Optimize DM lead qualification.\n- Increase qualified discovery calls.\n- Review underperforming content.\n`
        : `# Inversion Summary — DM Pipeline\n\nReporting period: Last 7 days\nReport status: Awaiting connected data\n\n## Primary Question\nHow could COPYVERSE fail to convert Instagram attention into consistent revenue?\n\n## Preventive Actions\n- Define lead qualification criteria.\n- Track first-response time.\n- Personalize high-intent conversations.\n- Establish structured follow-up intervals.\n- Document common objections.\n- Monitor discovery-call conversion.\n- Track every prospect through pipeline stages.\n`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = tab === 'weekly' ? 'weekly-review.md' : 'inversion-summary-dm-pipeline.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Slab>
      <SlabTitle
        eyebrow="COPYVERSE · intelligence reporting"
        title="Reports"
        meta="Weekly growth intelligence, funnel performance, audience behavior, and strategic risk analysis."
        right={
          <>
            <button type="button" onClick={exportMarkdown} className={PILL}>
              <Download className="h-3.5 w-3.5" />
              Export Markdown
            </button>
            <button type="button" onClick={() => window.print()} className={PILL}>
              <Printer className="h-3.5 w-3.5" />
              Export PDF
            </button>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('weekly')}
          className={`rounded-ctl border px-3 py-1.5 text-xs font-medium ${
            tab === 'weekly'
              ? 'border-os-border-bright bg-os-surface text-os-text'
              : 'border-os-border bg-os-bg text-os-dim hover:text-os-text'
          }`}
        >
          Weekly Review — Funnel &amp; Planted Problems
        </button>
        <button
          type="button"
          onClick={() => setTab('inversion')}
          className={`rounded-ctl border px-3 py-1.5 text-xs font-medium ${
            tab === 'inversion'
              ? 'border-os-border-bright bg-os-surface text-os-text'
              : 'border-os-border bg-os-bg text-os-dim hover:text-os-text'
          }`}
        >
          Inversion Summary — DM Pipeline
        </button>
      </div>

      {tab === 'weekly' ? (
        <div className="space-y-6">
          <SlabCard i={1} title="Weekly Review — Funnel & Planted Problems" sub="Last 7 days · Awaiting connected data">
            <div className="space-y-5 px-6 pb-6 pt-3">
              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">
                  Weekly Performance Overview
                </div>
                <MetricGrid
                  items={[
                    { label: 'Reach' },
                    { label: 'Engagement' },
                    { label: 'Profile visits' },
                    { label: 'Inbound leads' },
                    { label: 'Qualified leads' },
                    { label: 'Conversions' },
                    { label: 'Revenue generated' },
                  ]}
                />
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">Growth Funnel</div>
                <MetricGrid
                  items={[
                    { label: 'Content views' },
                    { label: 'Profile visits' },
                    { label: 'Audience interactions' },
                    { label: 'Inbound inquiries' },
                    { label: 'Qualified leads' },
                    { label: 'Client conversions' },
                  ]}
                />
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">Content Performance</div>
                <MetricGrid
                  items={[
                    { label: 'Top-performing content' },
                    { label: 'Lowest-performing content' },
                    { label: 'Best-performing hook' },
                    { label: 'Average engagement rate' },
                    { label: 'Average watch time' },
                    { label: 'Content published' },
                  ]}
                />
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">Audience Intelligence</div>
                <MetricGrid
                  items={[
                    { label: 'Follower growth' },
                    { label: 'New followers' },
                    { label: 'Unfollows' },
                    { label: 'Most engaged audience segment' },
                    { label: 'Primary audience location' },
                    { label: 'Peak engagement period' },
                  ]}
                />
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">Lead Intelligence</div>
                <MetricGrid
                  items={[
                    { label: 'New leads' },
                    { label: 'Qualified leads' },
                    { label: 'Follow-ups pending' },
                    { label: 'Discovery calls' },
                    { label: 'Deals closed' },
                    { label: 'Lead conversion rate' },
                  ]}
                />
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">Planted Problems</div>
                <MetricGrid
                  items={[
                    { label: 'Problems identified' },
                    { label: 'Problems published' },
                    { label: 'Audience responses' },
                    { label: 'Qualified conversations generated' },
                  ]}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-ctl border border-os-border bg-os-bg p-4 text-xs">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">Weekly Findings</div>
                  <ul className="mt-2 space-y-1.5 text-os-muted">
                    <li><b className="text-os-text">What worked:</b> Awaiting performance data.</li>
                    <li><b className="text-os-text">What underperformed:</b> Awaiting performance data.</li>
                    <li><b className="text-os-text">Missed opportunities:</b> Awaiting performance data.</li>
                    <li><b className="text-os-text">Recommended corrective actions:</b> Connect Instagram and lead data sources to generate actionable findings.</li>
                  </ul>
                </div>
                <div className="rounded-ctl border border-os-border bg-os-bg p-4 text-xs">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">Next Week&apos;s Priorities</div>
                  <ul className="mt-2 space-y-1.5 text-os-muted">
                    <li>• Improve content-to-profile conversion.</li>
                    <li>• Identify stronger audience pain points.</li>
                    <li>• Optimize DM lead qualification.</li>
                    <li>• Increase qualified discovery calls.</li>
                    <li>• Review underperforming content.</li>
                  </ul>
                </div>
              </div>
            </div>
          </SlabCard>
        </div>
      ) : (
        <div className="space-y-6">
          <SlabCard i={1} title="Inversion Summary — DM Pipeline" sub="Last 7 days · Awaiting connected data">
            <div className="space-y-5 px-6 pb-6 pt-3">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-ctl border border-os-border bg-os-bg p-4 text-xs">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">Inversion Objective</div>
                  <p className="mt-1.5 text-os-muted">
                    Identify the actions, bottlenecks, and behavioral patterns that prevent COPYVERSE from converting Instagram conversations into qualified clients.
                  </p>
                </div>
                <div className="rounded-ctl border border-os-border bg-os-bg p-4 text-xs">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">Primary Question</div>
                  <p className="mt-1.5 text-os-text font-medium">
                    How could COPYVERSE fail to convert Instagram attention into consistent revenue?
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">DM Pipeline Overview</div>
                <MetricGrid
                  items={[
                    { label: 'Inbound conversations' },
                    { label: 'Replies sent' },
                    { label: 'Qualified prospects' },
                    { label: 'Follow-ups completed' },
                    { label: 'Discovery calls booked' },
                    { label: 'Proposals delivered' },
                    { label: 'Clients converted' },
                  ]}
                />
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">Pipeline Leakage</div>
                <MetricGrid
                  items={[
                    { label: 'Conversation-to-reply rate' },
                    { label: 'Reply-to-qualified-lead rate' },
                    { label: 'Qualified-lead-to-call rate' },
                    { label: 'Call-to-proposal rate' },
                    { label: 'Proposal-to-client rate' },
                  ]}
                />
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-os-dim">Risk Register</div>
                <MetricGrid
                  items={[
                    { label: 'Critical risks' },
                    { label: 'High-priority risks' },
                    { label: 'Moderate risks' },
                    { label: 'Low-priority risks' },
                    { label: 'Resolved risks' },
                  ]}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-ctl border border-os-border bg-os-bg p-4 text-xs">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">Potential Failure Points</div>
                  <ul className="mt-2 space-y-1 text-os-muted">
                    <li>• Low-quality inbound inquiries</li>
                    <li>• Delayed first response</li>
                    <li>• Generic outreach messaging</li>
                    <li>• Weak lead qualification</li>
                    <li>• Inconsistent follow-up</li>
                    <li>• Poor offer positioning</li>
                    <li>• Unclear call-to-action</li>
                    <li>• Low discovery-call attendance</li>
                    <li>• Proposal objections</li>
                    <li>• Untracked conversations</li>
                  </ul>
                </div>
                <div className="rounded-ctl border border-os-border bg-os-bg p-4 text-xs">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">Inversion Analysis</div>
                  <ul className="mt-2 space-y-1.5 text-os-muted">
                    <li>• What could cause the DM pipeline to fail?</li>
                    <li>• Why might qualified prospects stop responding?</li>
                    <li>• Where could high-intent leads be lost?</li>
                    <li>• Which actions could reduce conversion probability?</li>
                    <li>• What operational failures could prevent revenue growth?</li>
                  </ul>
                </div>
                <div className="rounded-ctl border border-os-border bg-os-bg p-4 text-xs">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">Preventive Actions</div>
                  <ul className="mt-2 space-y-1 text-os-muted">
                    <li>• Define lead qualification criteria.</li>
                    <li>• Track first-response time.</li>
                    <li>• Personalize high-intent conversations.</li>
                    <li>• Establish structured follow-up intervals.</li>
                    <li>• Document common objections.</li>
                    <li>• Monitor discovery-call conversion.</li>
                    <li>• Track every prospect through pipeline stages.</li>
                  </ul>
                </div>
              </div>

              <div className="rounded-ctl border border-os-border bg-os-bg p-4 text-xs">
                <div className="font-mono text-[10px] uppercase tracking-wider text-os-dim">Strategic Recommendation</div>
                <p className="mt-1.5 text-os-muted">
                  Connect Instagram conversations, CRM records, and client conversion data to identify actual pipeline bottlenecks and prioritize corrective actions.
                </p>
              </div>
            </div>
          </SlabCard>
        </div>
      )}
    </Slab>
  );
}
