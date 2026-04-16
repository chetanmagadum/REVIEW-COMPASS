import { useState, useRef } from "react";
import { Upload, Plus, FileText, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Review } from "@/data/syntheticReviews";
import Papa from "papaparse";
import { toast } from "@/hooks/use-toast";

interface DataInputSectionProps {
  onAddReviews: (reviews: Review[]) => void;
}

function genId() {
  return "custom_" + Math.random().toString(36).substring(2, 10);
}

function inferSentiment(text: string, rating: number): { sentiment: "positive" | "negative" | "neutral"; score: number } {
  const positiveWords = ["great", "amazing", "love", "excellent", "best", "fantastic", "good", "happy", "wonderful", "accha", "bahut"];
  const negativeWords = ["terrible", "worst", "bad", "hate", "awful", "horrible", "poor", "broken", "ganda", "kharab"];
  const lower = text.toLowerCase();
  const posCount = positiveWords.filter(w => lower.includes(w)).length;
  const negCount = negativeWords.filter(w => lower.includes(w)).length;

  let score = 0.5;
  if (rating >= 4) score = 0.75 + posCount * 0.05;
  else if (rating <= 2) score = 0.25 - negCount * 0.05;
  else score = 0.5 + (posCount - negCount) * 0.1;
  score = Math.max(0, Math.min(1, score));

  const sentiment = score > 0.6 ? "positive" : score < 0.4 ? "negative" : "neutral";
  return { sentiment, score: Math.round(score * 100) / 100 };
}

function inferEmotions(text: string, sentiment: string): string[] {
  const lower = text.toLowerCase();
  const emotions: string[] = [];
  if (lower.match(/love|happy|great|amazing|joy|😊|👍|🔥/)) emotions.push("joy");
  if (lower.match(/anger|angry|terrible|worst|😡|🤮|!!!/)) emotions.push("anger");
  if (lower.match(/frustrat|annoy|disappoint|😤/)) emotions.push("frustration");
  if (emotions.length === 0) emotions.push(sentiment === "positive" ? "joy" : sentiment === "negative" ? "frustration" : "neutral");
  return emotions;
}

function detectLanguage(text: string): string {
  const hindiPattern = /[\u0900-\u097F]/;
  if (hindiPattern.test(text)) return "hi";
  const hinglishWords = ["hai", "bohot", "accha", "bahut", "kya", "nahi", "kar", "raha", "wala"];
  if (hinglishWords.some(w => text.toLowerCase().includes(w))) return "hinglish";
  return "en";
}

function parseCSVToReviews(data: any[]): Review[] {
  console.log("[DataInput] Parsing CSV data, rows:", data.length);
  return data
    .filter(row => row && (row.text || row.review || row.Review || row.Text))
    .map(row => {
      const text = row.text || row.review || row.Review || row.Text || "";
      const rating = parseInt(row.rating || row.Rating || "3") || 3;
      const { sentiment, score } = inferSentiment(text, rating);
      const product = row.product || row.Product || "Unknown Product";
      const category = (row.category || row.Category || "Electronics") as Review["category"];
      const validCategories = ["Electronics", "Food & Beverages", "Fashion"];
      const safeCategory = validCategories.includes(category) ? category : "Electronics" as Review["category"];

      return {
        id: genId(),
        text,
        product,
        category: safeCategory,
        date: row.date || row.Date || new Date().toISOString().split("T")[0],
        rating: Math.max(1, Math.min(5, rating)),
        sentiment,
        sentimentScore: score,
        aspects: [{ feature: "overall", sentiment, confidence: 0.7 }],
        language: detectLanguage(text),
        reviewType: (sentiment === "negative" ? "complaint" : sentiment === "positive" ? "praise" : "suggestion") as Review["reviewType"],
        emotions: inferEmotions(text, sentiment),
        authenticityScore: 0.8,
        isSpam: false,
        userId: `custom_user_${Math.floor(Math.random() * 50)}`,
        userType: "new" as const,
      };
    });
}

export function DataInputSection({ onAddReviews }: DataInputSectionProps) {
  const [rawText, setRawText] = useState("");
  const [rating, setRating] = useState("3");
  const [product, setProduct] = useState("");
  const [category, setCategory] = useState<string>("Electronics");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAddManual = () => {
    if (!rawText.trim()) {
      toast({ title: "Error", description: "Please enter review text", variant: "destructive" });
      return;
    }
    console.log("[DataInput] Adding manual review");
    const ratingNum = parseInt(rating);
    const { sentiment, score } = inferSentiment(rawText, ratingNum);
    const review: Review = {
      id: genId(),
      text: rawText.trim(),
      product: product || "Custom Product",
      category: category as Review["category"],
      date: new Date().toISOString().split("T")[0],
      rating: ratingNum,
      sentiment,
      sentimentScore: score,
      aspects: [{ feature: "overall", sentiment, confidence: 0.7 }],
      language: detectLanguage(rawText),
      reviewType: (sentiment === "negative" ? "complaint" : sentiment === "positive" ? "praise" : "suggestion") as Review["reviewType"],
      emotions: inferEmotions(rawText, sentiment),
      authenticityScore: 0.85,
      isSpam: false,
      userId: `manual_user_${Math.floor(Math.random() * 50)}`,
      userType: "new",
    };
    onAddReviews([review]);
    setRawText("");
    setProduct("");
    toast({ title: "Success", description: `Review added with ${sentiment} sentiment (${(score * 100).toFixed(0)}% confidence)` });
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    console.log("[DataInput] Processing CSV file:", file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          if (results.errors.length > 0) {
            console.warn("[DataInput] CSV parse warnings:", results.errors);
          }
          const reviews = parseCSVToReviews(results.data);
          if (reviews.length === 0) {
            toast({ title: "Error", description: "No valid reviews found. Ensure CSV has 'text' or 'review' column.", variant: "destructive" });
          } else {
            onAddReviews(reviews);
            toast({ title: "Success", description: `${reviews.length} reviews imported and analyzed` });
          }
        } catch (err) {
          console.error("[DataInput] CSV processing error:", err);
          toast({ title: "Error", description: "Failed to process CSV file", variant: "destructive" });
        }
        setIsProcessing(false);
      },
      error: (err) => {
        console.error("[DataInput] CSV parse error:", err);
        toast({ title: "Error", description: "Failed to read CSV file", variant: "destructive" });
        setIsProcessing(false);
      },
    });
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="glass-card p-5 animate-fade-in">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
        <FileText className="w-4 h-4" /> Data Input
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual Input */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Add Review Manually</p>
          <Textarea
            placeholder="Enter review text... (supports English, Hindi, Hinglish)"
            value={rawText}
            onChange={e => setRawText(e.target.value)}
            className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground min-h-[80px]"
          />
          <div className="flex gap-2">
            <Input
              placeholder="Product name"
              value={product}
              onChange={e => setProduct(e.target.value)}
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[160px] bg-secondary/50 border-border/50 text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-popover-foreground">
                <SelectItem value="Electronics">Electronics</SelectItem>
                <SelectItem value="Food & Beverages">Food & Beverages</SelectItem>
                <SelectItem value="Fashion">Fashion</SelectItem>
              </SelectContent>
            </Select>
            <Select value={rating} onValueChange={setRating}>
              <SelectTrigger className="w-[90px] bg-secondary/50 border-border/50 text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-popover-foreground">
                {[1, 2, 3, 4, 5].map(r => (
                  <SelectItem key={r} value={r.toString()}>{"★".repeat(r)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleAddManual} className="w-full">
            <Plus className="w-4 h-4 mr-2" /> Analyze & Add Review
          </Button>
        </div>

        {/* CSV Upload */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Upload CSV File</p>
          <div
            className="border-2 border-dashed border-border/50 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Click to upload or drag & drop</p>
            <p className="text-xs text-muted-foreground mt-1">CSV with columns: text/review, rating, product, category, date</p>
            {isProcessing && <p className="text-xs text-primary mt-2 animate-pulse">Processing...</p>}
          </div>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSVUpload} />
          <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/30">
            <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Uploaded reviews are automatically analyzed for sentiment, emotions, language, and aspects. Supports English, Hindi, and Hinglish text.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
