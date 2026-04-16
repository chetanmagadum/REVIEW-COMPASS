import { useState, useMemo, useCallback } from "react";
import { subDays } from "date-fns";
import { BarChart3, MessageSquare, TrendingUp, Shield, Star, Users } from "lucide-react";
import { syntheticReviews, getInsights, Review } from "@/data/syntheticReviews";
import { StatCard } from "@/components/dashboard/StatCard";
import { SentimentChart } from "@/components/dashboard/SentimentChart";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { AspectChart } from "@/components/dashboard/AspectChart";
import { ReviewTable } from "@/components/dashboard/ReviewTable";
import { InsightsPanel } from "@/components/dashboard/InsightsPanel";
import { FilterBar, Filters } from "@/components/dashboard/FilterBar";
import { EmotionChart } from "@/components/dashboard/EmotionChart";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { ExportBar } from "@/components/dashboard/ExportBar";
import { DataInputSection } from "@/components/dashboard/DataInputSection";

const Index = () => {
  const [customReviews, setCustomReviews] = useState<Review[]>([]);
  const allReviews = useMemo(() => [...syntheticReviews, ...customReviews], [customReviews]);

  const [filters, setFilters] = useState<Filters>({
    category: "all",
    sentiment: "all",
    dateRange: "all",
    search: "",
  });

  const handleAddReviews = useCallback((newReviews: Review[]) => {
    console.log(`[Index] Adding ${newReviews.length} new reviews`);
    setCustomReviews(prev => [...prev, ...newReviews]);
  }, []);

  const filteredReviews = useMemo(() => {
    let reviews = [...allReviews];
    if (filters.category !== "all") reviews = reviews.filter(r => r.category === filters.category);
    if (filters.sentiment !== "all") reviews = reviews.filter(r => r.sentiment === filters.sentiment);
    if (filters.dateRange !== "all") {
      const cutoff = subDays(new Date(), parseInt(filters.dateRange));
      reviews = reviews.filter(r => new Date(r.date) >= cutoff);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      reviews = reviews.filter(r => r.text.toLowerCase().includes(q) || r.product.toLowerCase().includes(q));
    }
    return reviews;
  }, [filters, allReviews]);

  const insights = useMemo(() => getInsights(filteredReviews), [filteredReviews]);
  const avgRating = filteredReviews.length > 0
    ? (filteredReviews.reduce((s, r) => s + r.rating, 0) / filteredReviews.length).toFixed(1)
    : "0";
  const spamCount = filteredReviews.filter(r => r.isSpam).length;
  const uniqueUsers = new Set(filteredReviews.map(r => r.userId)).size;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">ReviewIQ</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Customer Intelligence</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ExportBar reviews={filteredReviews} insights={insights} />
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Live • {allReviews.length} reviews loaded
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-6 space-y-6">
        {/* Data Input */}
        <DataInputSection onAddReviews={handleAddReviews} />

        {/* Filters */}
        <FilterBar filters={filters} onChange={setFilters} />

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard title="Total Reviews" value={insights.total} icon={MessageSquare} />
          <StatCard title="Positive" value={insights.positive} icon={TrendingUp} variant="positive" subtitle={`${insights.total > 0 ? ((insights.positive / insights.total) * 100).toFixed(0) : 0}%`} />
          <StatCard title="Negative" value={insights.negative} icon={TrendingUp} variant="negative" subtitle={`${insights.total > 0 ? ((insights.negative / insights.total) * 100).toFixed(0) : 0}%`} />
          <StatCard title="Avg Rating" value={avgRating} icon={Star} variant="warning" />
          <StatCard title="Spam Detected" value={spamCount} icon={Shield} variant="negative" />
          <StatCard title="Unique Users" value={uniqueUsers} icon={Users} />
        </div>

        <InsightsPanel trends={insights.trends} complaints={insights.complaints} praises={insights.praises} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <SentimentChart positive={insights.positive} negative={insights.negative} neutral={insights.neutral} />
          <CategoryBreakdown reviews={filteredReviews} />
          <EmotionChart reviews={filteredReviews} />
        </div>

        <TrendChart reviews={filteredReviews} />
        <AspectChart aspectMap={insights.aspectMap} />
        <ReviewTable reviews={filteredReviews} />
      </main>
    </div>
  );
};

export default Index;
