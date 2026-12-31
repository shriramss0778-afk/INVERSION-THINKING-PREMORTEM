/**
 * Single source of truth for the app's primary navigation. The Sidebar renders
 * these groups in order; the CommandPalette derives its digit (1–9) shortcuts
 * from the same visible order, so the two can never drift apart again.
 */
import {
  LayoutDashboard,
  FolderKanban,
  MessageSquare,
  Globe,
  Camera,
  Search,
  BookOpen,
  ArrowLeftRight,
  ShieldAlert,
  GitBranch,
  AlertOctagon,
  Activity,
  Compass,
  ListChecks,
  FlaskConical,
  Calendar,
  FileText,
  Settings,
} from 'lucide-react';

export type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };

export const NAV_WORKSPACE: NavItem[] = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/workflows', label: 'Projects', icon: FolderKanban },
  { href: '/chats', label: 'AI Chat', icon: MessageSquare },
];

export const NAV_INTELLIGENCE: NavItem[] = [
  { href: '/social', label: 'Instagram', icon: Camera },
  { href: '/reference', label: 'Research', icon: Search },
  { href: '/brain', label: 'Knowledge Base', icon: BookOpen },
];

export const NAV_THINKING: NavItem[] = [
  { href: '/blueprint', label: 'Inversion', icon: ArrowLeftRight },
  { href: '/doctor', label: 'Premortem', icon: ShieldAlert },
  { href: '/org', label: 'Root Causes', icon: GitBranch },
];

export const NAV_RISK: NavItem[] = [
  { href: '/trading', label: 'Risks', icon: AlertOctagon },
  { href: '/analytics', label: 'Signals', icon: Activity },
  { href: '/roadmap', label: 'Scenarios', icon: Compass },
];

export const NAV_EXECUTION: NavItem[] = [
  { href: '/tasks', label: 'Actions', icon: ListChecks },
  { href: '/adpilot', label: 'Experiments', icon: FlaskConical },
  { href: '/content', label: 'Content Planner', icon: Calendar },
  { href: '/usage', label: 'Reports', icon: FileText },
];

export const NAV_SETTINGS: NavItem[] = [
  { href: '/integrations', label: 'Settings', icon: Settings },
];

// Legacy group aliases for downstream consumers (palette, blueprint, screen-context, tests).
export const NAV_OPERATE = NAV_WORKSPACE;
export const NAV_AGENTS = NAV_THINKING;
export const NAV_SYSTEM = NAV_EXECUTION;
export const NAV_LIBRARY = NAV_SETTINGS;

/** Visible top-to-bottom order across all groups. */
export const NAV_ORDER: string[] = [
  ...NAV_WORKSPACE,
  ...NAV_INTELLIGENCE,
  ...NAV_THINKING,
  ...NAV_RISK,
  ...NAV_EXECUTION,
  ...NAV_SETTINGS,
].map((n) => n.href);

/** Digit keys 1–9 jump to the first nine views in visible order. */
export const DIGIT_VIEWS: string[] = NAV_ORDER.slice(0, 9);
