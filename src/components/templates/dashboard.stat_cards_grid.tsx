import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type Stat = {
  label: string;
  value: string;
  delta?: { value: string; positive: boolean };
};

export type StatCardsGridProps = { stats: Stat[] };

export function StatCardsGrid({ stats }: StatCardsGridProps) {
  return (
    <div className="grid gap-spacing-md md:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <Card
          key={s.label}
          style={{
            background: "var(--color-bg)",
            borderColor: "var(--color-border)",
          }}
        >
          <CardHeader>
            <CardTitle
              className="text-sm font-medium"
              style={{ color: "var(--color-muted-fg)" }}
            >
              {s.label}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-spacing-xs">
            <div
              className="text-3xl font-semibold tracking-tight"
              style={{ color: "var(--color-fg)" }}
            >
              {s.value}
            </div>
            {s.delta ? (
              <div
                className="text-sm"
                style={{
                  color: s.delta.positive
                    ? "var(--color-primary)"
                    : "var(--color-muted-fg)",
                }}
              >
                {s.delta.positive ? "▲" : "▼"} {s.delta.value}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default StatCardsGrid;
