import { Review } from "@/data/syntheticReviews";

export function exportCSV(reviews: Review[], filename = "reviewiq-export.csv") {
  try {
    const headers = [
      "ID", "Date", "Product", "Category", "Rating", "Sentiment", "Sentiment Score",
      "Review Type", "Text", "Aspects", "Emotions", "Language", "Authenticity Score",
      "Is Spam", "User ID", "User Type"
    ];

    const rows = reviews.map(r => [
      r.id,
      r.date,
      `"${r.product}"`,
      r.category,
      r.rating,
      r.sentiment,
      r.sentimentScore,
      r.reviewType,
      `"${r.text.replace(/"/g, '""')}"`,
      `"${r.aspects.map(a => `${a.feature}:${a.sentiment}:${a.confidence}`).join("; ")}"`,
      `"${r.emotions.join(", ")}"`,
      r.language,
      r.authenticityScore,
      r.isSpam,
      r.userId,
      r.userType,
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    downloadBlob(blob, filename);
    console.log(`[ExportCSV] Successfully exported ${reviews.length} reviews`);
    return true;
  } catch (error) {
    console.error("[ExportCSV] Failed:", error);
    return false;
  }
}

export async function exportPDF(
  reviews: Review[],
  insights: {
    total: number;
    positive: number;
    negative: number;
    neutral: number;
    trends: string[];
    complaints: { feature: string; count: number }[];
    praises: { feature: string; count: number }[];
  },
  filename = "reviewiq-report.pdf"
) {
  try {
    const { default: jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    // Title
    doc.setFontSize(22);
    doc.setTextColor(59, 130, 246);
    doc.text("ReviewIQ Intelligence Report", pageWidth / 2, y, { align: "center" });
    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    doc.text(`Generated: ${new Date().toLocaleDateString()} • ${reviews.length} reviews analyzed`, pageWidth / 2, y, { align: "center" });
    y += 15;

    // Executive Summary
    doc.setFontSize(14);
    doc.setTextColor(30, 30, 30);
    doc.text("Executive Summary", 14, y);
    y += 8;
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);

    const posPercent = ((insights.positive / insights.total) * 100).toFixed(1);
    const negPercent = ((insights.negative / insights.total) * 100).toFixed(1);
    const avgRating = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
    const spamCount = reviews.filter(r => r.isSpam).length;

    const summaryLines = [
      `Total Reviews: ${insights.total} | Avg Rating: ${avgRating}/5`,
      `Sentiment: ${posPercent}% Positive, ${negPercent}% Negative, ${((insights.neutral / insights.total) * 100).toFixed(1)}% Neutral`,
      `Spam Detected: ${spamCount} reviews flagged`,
      `Unique Users: ${new Set(reviews.map(r => r.userId)).size}`,
    ];
    summaryLines.forEach(line => {
      doc.text(line, 14, y);
      y += 6;
    });
    y += 6;

    // Trend Alerts
    if (insights.trends.length > 0) {
      doc.setFontSize(14);
      doc.setTextColor(220, 50, 50);
      doc.text("Trend Alerts", 14, y);
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      insights.trends.forEach(t => {
        const cleanTrend = t.replace(/[^\x20-\x7E]/g, "");
        const lines = doc.splitTextToSize(cleanTrend, pageWidth - 28);
        doc.text(lines, 14, y);
        y += lines.length * 5 + 3;
      });
      y += 4;
    }

    // Top Complaints
    doc.setFontSize(14);
    doc.setTextColor(30, 30, 30);
    doc.text("Top Complaints", 14, y);
    y += 4;
    autoTable(doc, {
      startY: y,
      head: [["Feature", "Count"]],
      body: insights.complaints.map(c => [c.feature, c.count.toString()]),
      theme: "striped",
      headStyles: { fillColor: [220, 50, 50] },
      margin: { left: 14 },
    });
    y = (doc as any).lastAutoTable.finalY + 10;

    // Top Praises
    doc.setFontSize(14);
    doc.text("Top Praises", 14, y);
    y += 4;
    autoTable(doc, {
      startY: y,
      head: [["Feature", "Count"]],
      body: insights.praises.map(p => [p.feature, p.count.toString()]),
      theme: "striped",
      headStyles: { fillColor: [34, 197, 94] },
      margin: { left: 14 },
    });
    y = (doc as any).lastAutoTable.finalY + 10;

    // Recent Reviews Table (top 30)
    if (y > 240) { doc.addPage(); y = 20; }
    doc.setFontSize(14);
    doc.text("Recent Reviews (Top 30)", 14, y);
    y += 4;
    autoTable(doc, {
      startY: y,
      head: [["Date", "Product", "Rating", "Sentiment", "Type", "Review (truncated)"]],
      body: reviews.slice(0, 30).map(r => [
        r.date,
        r.product,
        r.rating.toString(),
        r.sentiment,
        r.reviewType,
        r.text.substring(0, 60) + (r.text.length > 60 ? "..." : ""),
      ]),
      theme: "striped",
      headStyles: { fillColor: [59, 130, 246] },
      margin: { left: 14 },
      styles: { fontSize: 7, cellPadding: 2 },
      columnStyles: { 5: { cellWidth: 60 } },
    });

    doc.save(filename);
    console.log(`[ExportPDF] Successfully generated report with ${reviews.length} reviews`);
    return true;
  } catch (error) {
    console.error("[ExportPDF] Failed:", error);
    return false;
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
