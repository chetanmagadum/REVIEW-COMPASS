import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Review } from "@/data/syntheticReviews";
import { exportCSV, exportPDF } from "@/lib/exportUtils";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";

interface ExportBarProps {
  reviews: Review[];
  insights: {
    total: number;
    positive: number;
    negative: number;
    neutral: number;
    trends: string[];
    complaints: { feature: string; count: number }[];
    praises: { feature: string; count: number }[];
  };
}

export function ExportBar({ reviews, insights }: ExportBarProps) {
  const [exporting, setExporting] = useState<string | null>(null);

  const handleCSV = async () => {
    setExporting("csv");
    try {
      const ok = exportCSV(reviews);
      if (ok) toast({ title: "CSV Exported", description: `${reviews.length} reviews exported successfully` });
      else toast({ title: "Export Failed", description: "Could not generate CSV file", variant: "destructive" });
    } catch (e) {
      console.error("[ExportBar] CSV error:", e);
      toast({ title: "Export Failed", description: "Unexpected error during CSV export", variant: "destructive" });
    }
    setExporting(null);
  };

  const handlePDF = async () => {
    setExporting("pdf");
    try {
      const ok = await exportPDF(reviews, insights);
      if (ok) toast({ title: "PDF Report Generated", description: "Report downloaded successfully" });
      else toast({ title: "Export Failed", description: "Could not generate PDF report", variant: "destructive" });
    } catch (e) {
      console.error("[ExportBar] PDF error:", e);
      toast({ title: "Export Failed", description: "Unexpected error during PDF generation", variant: "destructive" });
    }
    setExporting(null);
  };

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCSV}
        disabled={!!exporting}
        className="border-border/50 text-foreground hover:bg-accent"
      >
        <Download className="w-4 h-4 mr-2" />
        {exporting === "csv" ? "Exporting..." : "Export CSV"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handlePDF}
        disabled={!!exporting}
        className="border-border/50 text-foreground hover:bg-accent"
      >
        <FileText className="w-4 h-4 mr-2" />
        {exporting === "pdf" ? "Generating..." : "PDF Report"}
      </Button>
    </div>
  );
}
