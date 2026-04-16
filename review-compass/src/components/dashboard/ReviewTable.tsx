import { Review } from "@/data/syntheticReviews";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface ReviewTableProps {
  reviews: Review[];
}

const sentimentColors = {
  positive: "bg-success/15 text-success border-success/30",
  negative: "bg-destructive/15 text-destructive border-destructive/30",
  neutral: "bg-warning/15 text-warning border-warning/30",
};

const typeColors = {
  complaint: "bg-destructive/15 text-destructive border-destructive/30",
  praise: "bg-success/15 text-success border-success/30",
  suggestion: "bg-primary/15 text-primary border-primary/30",
  query: "bg-warning/15 text-warning border-warning/30",
};

export function ReviewTable({ reviews }: ReviewTableProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const displayed = reviews.slice(0, 20);

  return (
    <div className="glass-card p-5 animate-fade-in">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Recent Reviews</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-2 text-muted-foreground font-medium">Review</th>
              <th className="text-left py-3 px-2 text-muted-foreground font-medium">Product</th>
              <th className="text-left py-3 px-2 text-muted-foreground font-medium">Sentiment</th>
              <th className="text-left py-3 px-2 text-muted-foreground font-medium">Type</th>
              <th className="text-left py-3 px-2 text-muted-foreground font-medium">Rating</th>
              <th className="text-left py-3 px-2 text-muted-foreground font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {displayed.map(review => (
              <tr
                key={review.id}
                className="border-b border-border/50 hover:bg-accent/30 cursor-pointer transition-colors"
                onClick={() => setExpanded(expanded === review.id ? null : review.id)}
              >
                <td className="py-3 px-2 max-w-xs">
                  <p className="truncate text-foreground">{review.text}</p>
                  {expanded === review.id && (
                    <div className="mt-2 p-3 rounded-lg bg-muted/50 space-y-2">
                      <p className="text-foreground text-xs whitespace-normal">{review.text}</p>
                      <div className="flex flex-wrap gap-1">
                        {review.aspects.map((a, i) => (
                          <span key={i} className={`text-xs px-2 py-0.5 rounded-full border ${sentimentColors[a.sentiment]}`}>
                            {a.feature} ({(a.confidence * 100).toFixed(0)}%)
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2 text-xs text-muted-foreground">
                        <span>Emotions: {review.emotions.join(", ")}</span>
                        <span>• Lang: {review.language}</span>
                        <span>• Auth: {(review.authenticityScore * 100).toFixed(0)}%</span>
                        {review.isSpam && <span className="text-destructive font-semibold">⚠ Potential Spam</span>}
                      </div>
                    </div>
                  )}
                </td>
                <td className="py-3 px-2 text-muted-foreground text-xs">{review.product}</td>
                <td className="py-3 px-2">
                  <Badge variant="outline" className={sentimentColors[review.sentiment]}>{review.sentiment}</Badge>
                </td>
                <td className="py-3 px-2">
                  <Badge variant="outline" className={typeColors[review.reviewType]}>{review.reviewType}</Badge>
                </td>
                <td className="py-3 px-2 text-foreground">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</td>
                <td className="py-3 px-2 text-muted-foreground text-xs">{review.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
