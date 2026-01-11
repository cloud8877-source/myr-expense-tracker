import { createClient } from "@/lib/supabase/server";
import { model, buildChatPrompt, type SpendingData } from "@/lib/gemini";
import { NextResponse } from "next/server";
import { format, startOfMonth, endOfMonth, differenceInDays } from "date-fns";

export async function POST(request: Request) {
  try {
    const { month, message } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const selectedMonth = new Date(month);

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!model) {
      return NextResponse.json({
        response: "AI features are not configured. Add GOOGLE_AI_API_KEY to enable the budget coach."
      });
    }

    const monthStart = format(startOfMonth(selectedMonth), "yyyy-MM-dd");
    const monthEnd = format(endOfMonth(selectedMonth), "yyyy-MM-dd");

    // Fetch spending data
    const [expensesResult, budgetsResult, categoriesResult] = await Promise.all([
      supabase
        .from("expenses")
        .select("*, categories(*)")
        .gte("date", monthStart)
        .lte("date", monthEnd),
      supabase
        .from("budgets")
        .select("*, categories(*)")
        .eq("month", monthStart),
      supabase.from("categories").select("*"),
    ]);

    const expenses = expensesResult.data || [];
    const budgets = budgetsResult.data || [];
    const categories = categoriesResult.data || [];

    // Calculate data
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    const daysRemaining = differenceInDays(endOfMonth(selectedMonth), new Date());

    // Category breakdown
    const categoryMap = new Map<string, { name: string; spent: number; budget: number }>();
    categories.forEach((c) => {
      categoryMap.set(c.id, { name: c.name, spent: 0, budget: 0 });
    });
    expenses.forEach((e) => {
      const cat = categoryMap.get(e.category_id);
      if (cat) cat.spent += e.amount;
    });
    budgets.forEach((b) => {
      const cat = categoryMap.get(b.category_id);
      if (cat) cat.budget = b.amount;
    });
    const categoryBreakdown = Array.from(categoryMap.values())
      .filter((c) => c.spent > 0 || c.budget > 0)
      .sort((a, b) => b.spent - a.spent);

    // Top merchants
    const merchantMap = new Map<string, number>();
    expenses.forEach((e) => {
      if (e.merchant) {
        merchantMap.set(e.merchant, (merchantMap.get(e.merchant) || 0) + e.amount);
      }
    });
    const topMerchants = Array.from(merchantMap.entries())
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const spendingData: SpendingData = {
      totalSpent,
      totalBudget,
      categoryBreakdown,
      topMerchants,
      lastMonthSpent: 0,
      daysRemaining: Math.max(0, daysRemaining),
    };

    // Generate response using Gemini
    const prompt = buildChatPrompt(spendingData, message);
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    return NextResponse.json({ response });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  }
}
