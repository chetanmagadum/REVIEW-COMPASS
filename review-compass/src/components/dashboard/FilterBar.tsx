import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Upload } from "lucide-react";
import { useRef } from "react";
import Papa from "papaparse";

export interface Filters {
  category: string;
  sentiment: string;
  dateRange: string;
  search: string;
}

interface FilterBarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onUploadCSV?: (data: any[]) => void;
}

export function FilterBar({ filters, onChange, onUploadCSV }: FilterBarProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      complete: (results) => onUploadCSV?.(results.data),
    });
  };

  return (
    <div className="glass-card p-4 flex flex-wrap gap-3 items-center animate-fade-in">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search reviews..."
          value={filters.search}
          onChange={e => onChange({ ...filters, search: e.target.value })}
          className="pl-9 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <Select value={filters.category} onValueChange={v => onChange({ ...filters, category: v })}>
        <SelectTrigger className="w-[160px] bg-secondary/50 border-border/50 text-foreground">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent className="bg-popover border-border text-popover-foreground">
          <SelectItem value="all">All Categories</SelectItem>
          <SelectItem value="Electronics">Electronics</SelectItem>
          <SelectItem value="Food & Beverages">Food & Beverages</SelectItem>
          <SelectItem value="Fashion">Fashion</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.sentiment} onValueChange={v => onChange({ ...filters, sentiment: v })}>
        <SelectTrigger className="w-[140px] bg-secondary/50 border-border/50 text-foreground">
          <SelectValue placeholder="Sentiment" />
        </SelectTrigger>
        <SelectContent className="bg-popover border-border text-popover-foreground">
          <SelectItem value="all">All Sentiment</SelectItem>
          <SelectItem value="positive">Positive</SelectItem>
          <SelectItem value="negative">Negative</SelectItem>
          <SelectItem value="neutral">Neutral</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.dateRange} onValueChange={v => onChange({ ...filters, dateRange: v })}>
        <SelectTrigger className="w-[130px] bg-secondary/50 border-border/50 text-foreground">
          <SelectValue placeholder="Date Range" />
        </SelectTrigger>
        <SelectContent className="bg-popover border-border text-popover-foreground">
          <SelectItem value="all">All Time</SelectItem>
          <SelectItem value="7">Last 7 Days</SelectItem>
          <SelectItem value="30">Last 30 Days</SelectItem>
          <SelectItem value="60">Last 60 Days</SelectItem>
        </SelectContent>
      </Select>

      <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSV} />
      <button
        onClick={() => fileRef.current?.click()}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors text-sm font-medium"
      >
        <Upload className="w-4 h-4" /> Upload CSV
      </button>
    </div>
  );
}
