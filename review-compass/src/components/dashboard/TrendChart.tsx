import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Review } from "@/data/syntheticReviews";
import { format, subDays, eachDayOfInterval } from "date-fns";

interface TrendChartProps {
  reviews: Review[];
}

export function TrendChart({ reviews }: TrendChartProps) {
  const today = new Date();
  const days = eachDayOfInterval({ start: subDays(today, 60), end: today });

  const data = days.map(day => {
    const dateStr = format(day, "yyyy-MM-dd");
    const dayReviews = reviews.filter(r => r.date === dateStr);
    const pos = dayReviews.filter(r => r.sentiment === "positive").length;
    const neg = dayReviews.filter(r => r.sentiment === "negative").length;
    const neu = dayReviews.filter(r => r.sentiment === "neutral").length;
    return { date: format(day, "MMM dd"), positive: pos, negative: neg, neutral: neu };
  });

  return (
    <div className="glass-card p-5 animate-fade-in">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Sentiment Trend (60 Days)</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 25%, 16%)" />
            <XAxis dataKey="date" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} tickLine={false} interval={9} />
            <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} tickLine={false} />
            <Tooltip contentStyle={{ background: "hsl(222, 44%, 10%)", border: "1px solid hsl(222, 25%, 16%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
            <Area type="monotone" dataKey="positive" stackId="1" stroke="hsl(152, 60%, 48%)" fill="hsl(152, 60%, 48%)" fillOpacity={0.3} />
            <Area type="monotone" dataKey="neutral" stackId="1" stroke="hsl(38, 92%, 55%)" fill="hsl(38, 92%, 55%)" fillOpacity={0.3} />
            <Area type="monotone" dataKey="negative" stackId="1" stroke="hsl(0, 72%, 55%)" fill="hsl(0, 72%, 55%)" fillOpacity={0.3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
