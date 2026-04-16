import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface AspectChartProps {
  aspectMap: Record<string, { positive: number; negative: number; neutral: number }>;
}

export function AspectChart({ aspectMap }: AspectChartProps) {
  const data = Object.entries(aspectMap)
    .map(([feature, counts]) => ({
      feature: feature.charAt(0).toUpperCase() + feature.slice(1),
      Positive: counts.positive,
      Negative: counts.negative,
      Neutral: counts.neutral,
    }))
    .sort((a, b) => (b.Positive + b.Negative + b.Neutral) - (a.Positive + a.Negative + a.Neutral))
    .slice(0, 10);

  return (
    <div className="glass-card p-5 animate-fade-in">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Feature-Level Breakdown</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 25%, 16%)" />
            <XAxis type="number" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <YAxis type="category" dataKey="feature" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} width={100} />
            <Tooltip contentStyle={{ background: "hsl(222, 44%, 10%)", border: "1px solid hsl(222, 25%, 16%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
            <Legend wrapperStyle={{ color: "hsl(210, 40%, 96%)" }} />
            <Bar dataKey="Positive" fill="hsl(152, 60%, 48%)" radius={[0, 4, 4, 0]} />
            <Bar dataKey="Negative" fill="hsl(0, 72%, 55%)" radius={[0, 4, 4, 0]} />
            <Bar dataKey="Neutral" fill="hsl(38, 92%, 55%)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
