import { Review } from "@/data/syntheticReviews";

interface EmotionChartProps {
  reviews: Review[];
}

const emotionConfig: Record<string, { color: string; emoji: string }> = {
  joy: { color: "bg-success", emoji: "😊" },
  anger: { color: "bg-destructive", emoji: "😡" },
  frustration: { color: "bg-warning", emoji: "😤" },
  neutral: { color: "bg-muted-foreground", emoji: "😐" },
  disgust: { color: "bg-destructive", emoji: "🤮" },
};

export function EmotionChart({ reviews }: EmotionChartProps) {
  const emotionCounts: Record<string, number> = {};
  reviews.forEach(r => r.emotions.forEach(e => {
    emotionCounts[e] = (emotionCounts[e] || 0) + 1;
  }));

  const sorted = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]);
  const max = sorted[0]?.[1] || 1;

  return (
    <div className="glass-card p-5 animate-fade-in">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Emotion Detection</h3>
      <div className="space-y-3">
        {sorted.map(([emotion, count]) => {
          const cfg = emotionConfig[emotion] || { color: "bg-primary", emoji: "💬" };
          return (
            <div key={emotion} className="flex items-center gap-3">
              <span className="text-lg">{cfg.emoji}</span>
              <span className="text-sm text-foreground capitalize w-20">{emotion}</span>
              <div className="flex-1 h-2 rounded-full bg-muted">
                <div className={`h-full rounded-full ${cfg.color} transition-all`} style={{ width: `${(count / max) * 100}%` }} />
              </div>
              <span className="text-xs text-muted-foreground w-8 text-right">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
