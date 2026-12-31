import { PageHeader } from '@/components/PageHeader';
import { Rise } from '@/components/motion';

export const dynamic = 'force-dynamic';

type ResearchBrief = {
  id: string;
  title: string;
  tag: string;
  question: string;
  claude: string;
  chatgpt: string;
  conclusion: string;
};

const RESEARCH_BRIEFS: ResearchBrief[] = [
  {
    id: 'brief-1',
    title: 'Research Brief #1: MARKET Analysis',
    tag: 'market',
    question: 'What drives qualified B2B DMs?',
    claude: 'Specific teardown hooks + DM keyword CTAs outperform generic tips.',
    chatgpt: 'Case-study Reels with clear offer bridges convert best.',
    conclusion: 'Use 2s visual hook + specific DM keyword CTA.',
  },
  {
    id: 'brief-2',
    title: 'Research Brief #2: HOOK Retention',
    tag: 'retention',
    question: 'Why do viewers skip within the first 3 seconds?',
    claude: 'Abstract intros and slow pacing cause >50% early drop-off; pattern-interrupts with a concrete number hold attention.',
    chatgpt: 'Leading with the end result or a contrarian claim cuts 3s skip rate by ~18%.',
    conclusion: 'Open with a concrete outcome + on-screen visual proof in frame 1.',
  },
  {
    id: 'brief-3',
    title: 'Research Brief #3: OFFER Positioning',
    tag: 'conversion',
    question: 'Why do high-DM posts sometimes produce 0 qualified leads?',
    claude: 'Freebie-only CTAs attract non-buyers; adding a qualifying question in the DM flow filters intent.',
    chatgpt: 'Pairing the lead magnet with a 1-sentence ICP callout lifts qualified lead rate.',
    conclusion: 'Gate DM automations with a 1-step ICP qualification question.',
  },
  {
    id: 'brief-4',
    title: 'Research Brief #4: CONTENT Cadence',
    tag: 'distribution',
    question: 'What posting mix maximizes both reach and pipeline?',
    claude: '3 teardown Reels + 1 deep-dive carousel per week balances top-of-funnel reach and saves.',
    chatgpt: 'Consistent pillar rotation (Hook Teardowns, DM Conversion, Founder Systems) prevents audience fatigue.',
    conclusion: 'Run a 3:1 Reel-to-Carousel weekly cadence across the 3 core pillars.',
  },
];

export default function ReferencePage() {
  return (
    <div>
      <PageHeader
        eyebrow="intelligence"
        title="Research"
      />
      <Rise i={1} className="grid gap-4 md:grid-cols-2">
        {RESEARCH_BRIEFS.map((brief) => (
          <div
            key={brief.id}
            data-lens="r"
            className="pressable is-row flex flex-col gap-3 rounded-lg-t border border-os-border bg-os-surface p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14.5px] font-bold text-os-text">{brief.title}</h2>
              <span className="rounded-sm-t border border-[var(--accent-line)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-os-accent">
                {brief.tag}
              </span>
            </div>

            <div className="text-[13px] font-medium text-os-text">{brief.question}</div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-sm-t border border-os-border bg-os-surface2 p-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-os-accent">
                  CLAUDE
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-os-muted">{brief.claude}</p>
              </div>
              <div className="rounded-sm-t border border-os-border bg-os-surface2 p-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-os-accent">
                  CHATGPT
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-os-muted">{brief.chatgpt}</p>
              </div>
            </div>

            <div className="rounded-sm-t border border-[var(--accent-line)] bg-[var(--accent-soft)] px-3 py-2 text-[12.5px] text-os-text">
              <span className="font-semibold">Conclusion: </span>
              {brief.conclusion}
            </div>
          </div>
        ))}
      </Rise>
    </div>
  );
}
