import { addDays, subDays, format } from "date-fns";

export interface Review {
  id: string;
  text: string;
  product: string;
  category: "Electronics" | "Food & Beverages" | "Fashion";
  date: string;
  rating: number;
  sentiment: "positive" | "negative" | "neutral";
  sentimentScore: number;
  aspects: { feature: string; sentiment: "positive" | "negative" | "neutral"; confidence: number }[];
  language: string;
  reviewType: "complaint" | "praise" | "suggestion" | "query";
  emotions: string[];
  authenticityScore: number;
  isSpam: boolean;
  userId: string;
  userType: "new" | "repeat";
}

const today = new Date();

type ReviewTemplate = { text: string; rating: number; aspects: { feature: string; sentiment: "positive" | "negative" | "neutral"; confidence: number }[]; emotions: string[]; reviewType: "complaint" | "praise" | "suggestion" | "query" };

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function genId() {
  return Math.random().toString(36).substring(2, 10);
}

const electronicsReviews: ReviewTemplate[] = [
  { text: "Battery life is amazing, lasts 2 full days! Camera quality is top notch.", rating: 5, aspects: [{ feature: "battery", sentiment: "positive" as const, confidence: 0.95 }, { feature: "camera", sentiment: "positive" as const, confidence: 0.92 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "The phone heats up a lot during gaming. Battery drains fast.", rating: 2, aspects: [{ feature: "performance", sentiment: "negative" as const, confidence: 0.88 }, { feature: "battery", sentiment: "negative" as const, confidence: 0.91 }], emotions: ["frustration"], reviewType: "complaint" as const },
  { text: "Display is stunning but the speaker quality could be better.", rating: 3, aspects: [{ feature: "display", sentiment: "positive" as const, confidence: 0.9 }, { feature: "audio", sentiment: "negative" as const, confidence: 0.85 }], emotions: ["neutral"], reviewType: "suggestion" as const },
  { text: "Ye phone bohot accha hai! Battery backup kaafi impressive hai 🔋", rating: 5, aspects: [{ feature: "battery", sentiment: "positive" as const, confidence: 0.88 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "Customer service was terrible. Waited 3 hours on call for warranty claim.", rating: 1, aspects: [{ feature: "customer service", sentiment: "negative" as const, confidence: 0.96 }], emotions: ["anger"], reviewType: "complaint" as const },
  { text: "Screen cracked within a week. Worst build quality ever!!", rating: 1, aspects: [{ feature: "durability", sentiment: "negative" as const, confidence: 0.94 }], emotions: ["anger", "frustration"], reviewType: "complaint" as const },
  { text: "Fast charging is a game changer. 0 to 80% in 30 mins 🚀", rating: 5, aspects: [{ feature: "charging", sentiment: "positive" as const, confidence: 0.93 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "Packaging was damaged when delivered. Product was fine though.", rating: 3, aspects: [{ feature: "packaging", sentiment: "negative" as const, confidence: 0.87 }, { feature: "delivery", sentiment: "negative" as const, confidence: 0.8 }], emotions: ["neutral"], reviewType: "complaint" as const },
  { text: "Is this phone water resistant? The description doesn't say clearly.", rating: 3, aspects: [{ feature: "durability", sentiment: "neutral" as const, confidence: 0.7 }], emotions: ["neutral"], reviewType: "query" as const },
  { text: "Software updates are slow. Still waiting for the latest OS version.", rating: 2, aspects: [{ feature: "software", sentiment: "negative" as const, confidence: 0.89 }], emotions: ["frustration"], reviewType: "complaint" as const },
  { text: "Camera is decent for the price but night mode needs improvement.", rating: 3, aspects: [{ feature: "camera", sentiment: "neutral" as const, confidence: 0.82 }], emotions: ["neutral"], reviewType: "suggestion" as const },
  { text: "Bahut ganda experience hai. Return karna chahta hun.", rating: 1, aspects: [{ feature: "overall", sentiment: "negative" as const, confidence: 0.9 }], emotions: ["anger"], reviewType: "complaint" as const },
  { text: "Great value for money! Does everything I need it to do 👍", rating: 5, aspects: [{ feature: "value", sentiment: "positive" as const, confidence: 0.91 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "The fingerprint sensor stopped working after update. Very annoying.", rating: 2, aspects: [{ feature: "software", sentiment: "negative" as const, confidence: 0.88 }, { feature: "biometrics", sentiment: "negative" as const, confidence: 0.92 }], emotions: ["frustration"], reviewType: "complaint" as const },
  { text: "Oh wow such amazing product very good buy now!!! Best best best", rating: 5, aspects: [{ feature: "overall", sentiment: "positive" as const, confidence: 0.4 }], emotions: ["neutral"], reviewType: "praise" as const },
];

const foodReviews: ReviewTemplate[] = [
  { text: "The taste is absolutely divine! Best chocolate I've ever had.", rating: 5, aspects: [{ feature: "taste", sentiment: "positive" as const, confidence: 0.96 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "Packaging was leaking when it arrived. Product was stale.", rating: 1, aspects: [{ feature: "packaging", sentiment: "negative" as const, confidence: 0.95 }, { feature: "freshness", sentiment: "negative" as const, confidence: 0.93 }], emotions: ["anger"], reviewType: "complaint" as const },
  { text: "Swaad accha hai but quantity bahut kam hai for the price 😤", rating: 2, aspects: [{ feature: "taste", sentiment: "positive" as const, confidence: 0.85 }, { feature: "value", sentiment: "negative" as const, confidence: 0.9 }], emotions: ["frustration"], reviewType: "complaint" as const },
  { text: "Love the new mango flavor! Please make it a permanent item.", rating: 5, aspects: [{ feature: "taste", sentiment: "positive" as const, confidence: 0.94 }], emotions: ["joy"], reviewType: "suggestion" as const },
  { text: "Found a hair in my food packet. Absolutely disgusting!! 🤮", rating: 1, aspects: [{ feature: "quality control", sentiment: "negative" as const, confidence: 0.98 }], emotions: ["anger", "disgust"], reviewType: "complaint" as const },
  { text: "Delivery was super fast, everything was fresh. Happy customer!", rating: 5, aspects: [{ feature: "delivery", sentiment: "positive" as const, confidence: 0.92 }, { feature: "freshness", sentiment: "positive" as const, confidence: 0.91 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "Too much sugar. Would prefer a less sweet version.", rating: 3, aspects: [{ feature: "taste", sentiment: "negative" as const, confidence: 0.86 }], emotions: ["neutral"], reviewType: "suggestion" as const },
  { text: "Expiry date was barely 2 weeks away. Not acceptable for online orders.", rating: 2, aspects: [{ feature: "freshness", sentiment: "negative" as const, confidence: 0.93 }], emotions: ["frustration"], reviewType: "complaint" as const },
  { text: "The organic claims seem dubious. Is this actually certified?", rating: 3, aspects: [{ feature: "quality", sentiment: "neutral" as const, confidence: 0.75 }], emotions: ["neutral"], reviewType: "query" as const },
  { text: "Perfect snack for my kids. They love it! Healthy and tasty.", rating: 5, aspects: [{ feature: "taste", sentiment: "positive" as const, confidence: 0.9 }, { feature: "health", sentiment: "positive" as const, confidence: 0.88 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "Same product but quality has gone down drastically in recent batches.", rating: 2, aspects: [{ feature: "quality", sentiment: "negative" as const, confidence: 0.91 }], emotions: ["frustration"], reviewType: "complaint" as const },
  { text: "Packaging leaking again! Third time this month. Fix this!", rating: 1, aspects: [{ feature: "packaging", sentiment: "negative" as const, confidence: 0.97 }], emotions: ["anger"], reviewType: "complaint" as const },
];

const fashionReviews: ReviewTemplate[] = [
  { text: "The fabric quality is excellent! Fits perfectly as per size chart.", rating: 5, aspects: [{ feature: "fabric", sentiment: "positive" as const, confidence: 0.94 }, { feature: "fit", sentiment: "positive" as const, confidence: 0.92 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "Color faded after first wash. Very disappointing for the price.", rating: 1, aspects: [{ feature: "durability", sentiment: "negative" as const, confidence: 0.93 }, { feature: "value", sentiment: "negative" as const, confidence: 0.89 }], emotions: ["frustration"], reviewType: "complaint" as const },
  { text: "Kapde ka color bilkul alag tha photo se. Return kar diya.", rating: 1, aspects: [{ feature: "accuracy", sentiment: "negative" as const, confidence: 0.92 }], emotions: ["anger"], reviewType: "complaint" as const },
  { text: "Super comfortable! Wearing it daily now. Will buy more colors.", rating: 5, aspects: [{ feature: "comfort", sentiment: "positive" as const, confidence: 0.95 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "Stitching came apart in 2 days. Terrible quality control.", rating: 1, aspects: [{ feature: "durability", sentiment: "negative" as const, confidence: 0.96 }], emotions: ["anger"], reviewType: "complaint" as const },
  { text: "Delivered wrong size AGAIN. Customer support is useless.", rating: 1, aspects: [{ feature: "delivery", sentiment: "negative" as const, confidence: 0.94 }, { feature: "customer service", sentiment: "negative" as const, confidence: 0.95 }], emotions: ["anger", "frustration"], reviewType: "complaint" as const },
  { text: "Love the design! Very trendy and comfortable for daily wear.", rating: 4, aspects: [{ feature: "design", sentiment: "positive" as const, confidence: 0.91 }, { feature: "comfort", sentiment: "positive" as const, confidence: 0.89 }], emotions: ["joy"], reviewType: "praise" as const },
  { text: "Should offer more plus size options. Limited range currently.", rating: 3, aspects: [{ feature: "variety", sentiment: "negative" as const, confidence: 0.84 }], emotions: ["neutral"], reviewType: "suggestion" as const },
  { text: "Material is see-through. Cannot wear without an inner. Misleading photos.", rating: 2, aspects: [{ feature: "fabric", sentiment: "negative" as const, confidence: 0.92 }, { feature: "accuracy", sentiment: "negative" as const, confidence: 0.9 }], emotions: ["frustration"], reviewType: "complaint" as const },
  { text: "Packaging was premium. Felt like unboxing a luxury item!", rating: 5, aspects: [{ feature: "packaging", sentiment: "positive" as const, confidence: 0.93 }], emotions: ["joy"], reviewType: "praise" as const },
];

const products: Record<string, string[]> = {
  Electronics: ["SmartPhone Pro X", "EarBuds Ultra", "TabletMax 10"],
  "Food & Beverages": ["Choco Delight Bar", "Organic Green Tea", "Mango Juice Plus"],
  Fashion: ["Classic Cotton Tee", "Slim Fit Jeans", "Summer Maxi Dress"],
};

const languages = ["en", "en", "en", "en", "hi", "hi", "hinglish"];

function generateReviews(): Review[] {
  const reviews: Review[] = [];
  const categories: ("Electronics" | "Food & Beverages" | "Fashion")[] = ["Electronics", "Food & Beverages", "Fashion"];
  const templates = { Electronics: electronicsReviews, "Food & Beverages": foodReviews, Fashion: fashionReviews };
  
  // HIDDEN TREND: Packaging complaints spike in last 30 days for Food & Beverages
  // HIDDEN TREND: Battery complaints increase for Electronics in last 2 weeks
  // HIDDEN TREND: Delivery complaints surge for Fashion in last 10 days

  for (let i = 0; i < 270; i++) {
    const daysAgo = Math.floor(rand(0, 90));
    const date = format(subDays(today, daysAgo), "yyyy-MM-dd");
    const cat = pick(categories);
    const pool = templates[cat];
    let template = pick(pool);

    // Inject hidden trends
    if (cat === "Food & Beverages" && daysAgo < 30 && Math.random() < 0.45) {
      template = pool.find(r => r.aspects.some(a => a.feature === "packaging" && a.sentiment === "negative")) || template;
    }
    if (cat === "Electronics" && daysAgo < 14 && Math.random() < 0.5) {
      template = pool.find(r => r.aspects.some(a => a.feature === "battery" && a.sentiment === "negative")) || template;
    }
    if (cat === "Fashion" && daysAgo < 10 && Math.random() < 0.55) {
      template = pool.find(r => r.aspects.some(a => a.feature === "delivery" && a.sentiment === "negative")) || template;
    }

    const sentimentScore = template.rating >= 4 ? rand(0.7, 1) : template.rating <= 2 ? rand(0, 0.3) : rand(0.35, 0.65);
    const sentiment = sentimentScore > 0.6 ? "positive" : sentimentScore < 0.4 ? "negative" : "neutral";
    const isSpam = Math.random() < 0.03;
    const authenticityScore = isSpam ? rand(0.1, 0.4) : rand(0.7, 1);

    reviews.push({
      id: genId(),
      text: template.text,
      product: pick(products[cat]),
      category: cat,
      date,
      rating: template.rating,
      sentiment,
      sentimentScore: Math.round(sentimentScore * 100) / 100,
      aspects: template.aspects,
      language: pick(languages),
      reviewType: template.reviewType,
      emotions: template.emotions,
      authenticityScore: Math.round(authenticityScore * 100) / 100,
      isSpam,
      userId: `user_${Math.floor(rand(1, 80))}`,
      userType: Math.random() < 0.4 ? "new" : "repeat",
    });
  }

  return reviews.sort((a, b) => b.date.localeCompare(a.date));
}

export const syntheticReviews = generateReviews();

export function getInsights(reviews: Review[]) {
  const total = reviews.length;
  const positive = reviews.filter(r => r.sentiment === "positive").length;
  const negative = reviews.filter(r => r.sentiment === "negative").length;
  const neutral = reviews.filter(r => r.sentiment === "neutral").length;

  // Aspect frequency
  const aspectMap: Record<string, { positive: number; negative: number; neutral: number }> = {};
  reviews.forEach(r => {
    r.aspects.forEach(a => {
      if (!aspectMap[a.feature]) aspectMap[a.feature] = { positive: 0, negative: 0, neutral: 0 };
      aspectMap[a.feature][a.sentiment]++;
    });
  });

  // Trend detection - compare last 30 days vs previous 30 days
  const last30 = reviews.filter(r => {
    const d = new Date(r.date);
    return d >= subDays(today, 30);
  });
  const prev30 = reviews.filter(r => {
    const d = new Date(r.date);
    return d >= subDays(today, 60) && d < subDays(today, 30);
  });

  const trends: string[] = [];
  const aspectLast: Record<string, number> = {};
  const aspectPrev: Record<string, number> = {};
  
  last30.forEach(r => r.aspects.forEach(a => {
    if (a.sentiment === "negative") aspectLast[a.feature] = (aspectLast[a.feature] || 0) + 1;
  }));
  prev30.forEach(r => r.aspects.forEach(a => {
    if (a.sentiment === "negative") aspectPrev[a.feature] = (aspectPrev[a.feature] || 0) + 1;
  }));

  Object.keys(aspectLast).forEach(feature => {
    const cur = aspectLast[feature] || 0;
    const prev = aspectPrev[feature] || 1;
    const change = ((cur - prev) / prev) * 100;
    if (change > 50) {
      trends.push(`⚠️ "${feature}" complaints increased by ${Math.round(change)}% in the last 30 days`);
    }
  });

  // Top complaints and praises
  const complaints = Object.entries(aspectMap)
    .map(([feature, counts]) => ({ feature, count: counts.negative }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const praises = Object.entries(aspectMap)
    .map(([feature, counts]) => ({ feature, count: counts.positive }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return { total, positive, negative, neutral, aspectMap, trends, complaints, praises };
}
