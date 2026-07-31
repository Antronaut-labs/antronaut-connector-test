import type { Project, File as ProjectFile, Session } from "@/types";
import StatCardsGrid from "@/components/templates/dashboard.stat_cards_grid";
import type { Stat } from "@/components/templates/dashboard.stat_cards_grid";

export interface DashboardStatsProps {
  projects: Project[];
  files: ProjectFile[];
  sessions?: Session[];
}

function isWithinDays(dateString: string, days: number, from: Date): boolean {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return false;
  const diffMs = from.getTime() - date.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs < days * dayMs;
}

function computeDelta(
  items: { created_at: string }[]
): { value: string; positive: boolean } | undefined {
  const now = new Date();
  const recent = items.filter((item) => isWithinDays(item.created_at, 7, now)).length;
  const previous = items.filter((item) => {
    const date = new Date(item.created_at);
    const diffMs = now.getTime() - date.getTime();
    const dayMs = 24 * 60 * 60 * 1000;
    return diffMs >= 7 * dayMs && diffMs < 14 * dayMs;
  }).length;

  if (recent === 0 && previous === 0) return undefined;

  if (previous === 0) {
    return { value: `+${recent}`, positive: recent >= 0 };
  }

  const diff = recent - previous;
  const pct = Math.round((diff / previous) * 100);
  const sign = pct >= 0 ? "+" : "";
  return { value: `${sign}${pct}%`, positive: pct >= 0 };
}

export default function DashboardStats({
  projects,
  files,
  sessions = [],
}: DashboardStatsProps): JSX.Element {
  const now = new Date();

  const activeProjects = projects.length;
  const totalFiles = files.length;
  const recentUploads = files.filter((file) => isWithinDays(file.created_at, 7, now)).length;
  const activeSessions = sessions.filter((session) => isWithinDays(session.created_at, 1, now)).length;

  const stats: Stat[] = [
    {
      label: "Active Projects",
      value: String(activeProjects),
      delta: computeDelta(projects),
    },
    {
      label: "Total Files",
      value: String(totalFiles),
      delta: computeDelta(files),
    },
    {
      label: "Uploads (7d)",
      value: String(recentUploads),
    },
    {
      label: "Active Sessions",
      value: String(activeSessions),
    },
  ];

  return <StatCardsGrid stats={stats} />;
}