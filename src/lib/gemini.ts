import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GOOGLE_AI_API_KEY;

if (!apiKey) {
  console.warn("GOOGLE_AI_API_KEY not set - AI features will be disabled");
}

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export const model = genAI?.getGenerativeModel({
  model: "gemini-2.0-flash",
});

export interface SpendingData {
  totalSpent: number;
  totalBudget: number;
  categoryBreakdown: { name: string; spent: number; budget: number }[];
  topMerchants: { name: string; amount: number }[];
  lastMonthSpent: number;
  daysRemaining: number;
}

export function buildInsightsPrompt(data: SpendingData): string {
  const budgetPercent = data.totalBudget > 0
    ? ((data.totalSpent / data.totalBudget) * 100).toFixed(0)
    : 0;

  const trendPercent = data.lastMonthSpent > 0
    ? (((data.totalSpent - data.lastMonthSpent) / data.lastMonthSpent) * 100).toFixed(0)
    : 0;

  const overBudgetCategories = data.categoryBreakdown
    .filter((c) => c.budget > 0 && c.spent > c.budget)
    .map((c) => `${c.name} (RM${(c.spent - c.budget).toFixed(0)} over)`);

  const highSpendCategories = data.categoryBreakdown
    .filter((c) => c.budget > 0 && c.spent / c.budget > 0.8)
    .map((c) => c.name);

  return `You are a friendly Malaysian budget coach. Analyze this spending data and provide 3-4 brief, actionable insights in Manglish style (casual English with occasional Malay words like "lah", "kan", "boleh").

Current Month Data:
- Total spent: RM${data.totalSpent.toFixed(2)}
- Total budget: RM${data.totalBudget.toFixed(2)} (${budgetPercent}% used)
- Days remaining: ${data.daysRemaining}
- Trend vs last month: ${trendPercent}%
- Over-budget categories: ${overBudgetCategories.length > 0 ? overBudgetCategories.join(", ") : "None"}
- Categories at >80% budget: ${highSpendCategories.length > 0 ? highSpendCategories.join(", ") : "None"}
- Top spending category: ${data.categoryBreakdown[0]?.name || "None"} (RM${data.categoryBreakdown[0]?.spent.toFixed(2) || 0})
- Top merchants: ${data.topMerchants.slice(0, 3).map((m) => m.name).join(", ") || "None recorded"}

Provide insights as a JSON array of strings. Each insight should be 1-2 sentences max. Focus on:
1. Budget warnings (if applicable)
2. Spending trends
3. Practical tips to save money
4. Positive encouragement (if doing well)

Response format: ["insight1", "insight2", "insight3"]`;
}

export function buildChatPrompt(data: SpendingData, question: string): string {
  return `You are a friendly Malaysian budget coach. The user is asking about their finances. Be helpful, concise, and use casual Manglish style.

User's Current Month Data:
- Total spent: RM${data.totalSpent.toFixed(2)}
- Budget: RM${data.totalBudget.toFixed(2)}
- Days remaining: ${data.daysRemaining}
- Categories: ${data.categoryBreakdown.map((c) => `${c.name}: RM${c.spent.toFixed(0)}/${c.budget || "no budget"}`).join(", ")}
- Top merchants: ${data.topMerchants.slice(0, 5).map((m) => `${m.name}: RM${m.amount.toFixed(0)}`).join(", ")}

User question: ${question}

Provide a helpful, friendly response in 2-4 sentences. Be specific and reference their actual data when relevant.`;
}
