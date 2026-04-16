import { Review } from "@/data/syntheticReviews";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface CategoryBreakdownProps {
  reviews: Review[];
}

const COLORS = ["hsl(192, 91%, 52%)", "hsl(270, 60%, 60%)", "hsl(320, 60%, 55%)"];

export function CategoryBreakdown({ reviews }: CategoryBreakdownProps) {
  const catCounts: Record<string, number> = {};
  reviews.forEach(r => { catCounts[r.category] = (catCounts[r.category] || 0) + 1; });
  const data = Object.entries(catCounts).map(([name, value]) => ({ name, value }));

  return (
    <div className="glass-card p-5 animate-fade-in">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Category Distribution</h3>
      <div className="flex items-center gap-6">
        <div className="w-36 h-36">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" outerRadius={60} dataKey="value" strokeWidth={0}>
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(222, 44%, 10%)", border: "1px solid hsl(222, 25%, 16%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2">
          {data.map((entry, i) => (
            <div key={entry.name} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              <span className="text-sm text-muted-foreground">{entry.name}</span>
              <span className="text-sm font-semibold text-foreground ml-auto">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
