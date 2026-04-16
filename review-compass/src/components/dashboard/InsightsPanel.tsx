import { AlertTriangle, TrendingUp, TrendingDown, Lightbulb } from "lucide-react";

interface InsightsPanelProps {
  trends: string[];
  complaints: { feature: string; count: number }[];
  praises: { feature: string; count: number }[];
}

export function InsightsPanel({ trends, complaints, praises }: InsightsPanelProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-fade-in">
      {/* Trend Alerts */}
      <div className="glass-card p-5 glow-destructive border-destructive/20">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-destructive" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Trend Alerts</h3>
        </div>
        <div className="space-y-2">
          {trends.length === 0 && <p className="text-xs text-muted-foreground">No significant trends detected</p>}
          {trends.map((t, i) => (
            <p key={i} className="text-xs text-foreground leading-relaxed">{t}</p>
          ))}
        </div>
      </div>

      {/* Top Complaints */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <TrendingDown className="w-4 h-4 text-destructive" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Top Complaints</h3>
        </div>
        <div className="space-y-2">
          {complaints.map((c, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-sm text-foreground capitalize">{c.feature}</span>
              <div className="flex items-center gap-2">
                <div className="h-1.5 rounded-full bg-destructive/20 w-20">
                  <div className="h-full rounded-full bg-destructive" style={{ width: `${Math.min(100, (c.count / (complaints[0]?.count || 1)) * 100)}%` }} />
                </div>
                <span className="text-xs text-muted-foreground w-6 text-right">{c.count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Praises */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-success" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Top Praises</h3>
        </div>
        <div className="space-y-2">
          {praises.map((p, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-sm text-foreground capitalize">{p.feature}</span>
              <div className="flex items-center gap-2">
                <div className="h-1.5 rounded-full bg-success/20 w-20">
                  <div className="h-full rounded-full bg-success" style={{ width: `${Math.min(100, (p.count / (praises[0]?.count || 1)) * 100)}%` }} />
                </div>
                <span className="text-xs text-muted-foreground w-6 text-right">{p.count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
