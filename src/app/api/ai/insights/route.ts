import { createClient } from "@/lib/supabase/server";
import { model, buildInsightsPrompt, type SpendingData } from "@/lib/gemini";
import { NextResponse } from "next/server";
import { format, startOfMonth, endOfMonth, differenceInDays } from "date-fns";

export async function POST(request: Request) {
  try {
    const { month } = await request.json();
    const selectedMonth = new Date(month);

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!model) {
      return NextResponse.json({
        insights: ["AI features are not configured. Add GOOGLE_AI_API_KEY to enable."]
      });
    }

    const monthStart = format(startOfMonth(selectedMonth), "yyyy-MM-dd");
    const monthEnd = format(endOfMonth(selectedMonth), "yyyy-MM-dd");

    // Fetch all data needed for insights
    const [expensesResult, budgetsResult, lastMonthResult, categoriesResult] = await Promise.all([
      supabase
        .from("expenses")
        .select("*, categories(*)")
        .gte("date", monthStart)
        .lte("date", monthEnd),
      supabase
        .from("budgets")
        .select("*, categories(*)")
        .eq("month", monthStart),
      supabase
        .from("expenses")
        .select("amount")
        .gte("date", format(startOfMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1)), "yyyy-MM-dd"))
        .lte("date", format(endOfMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1)), "yyyy-MM-dd")),
      supabase.from("categories").select("*"),
    ]);

    const expenses = expensesResult.data || [];
    const budgets = budgetsResult.data || [];
    const lastMonthExpenses = lastMonthResult.data || [];
    const categories = categoriesResult.data || [];

    // Calculate totals
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    const lastMonthSpent = lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const daysRemaining = differenceInDays(endOfMonth(selectedMonth), new Date());

    // Calculate category breakdown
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

    // Calculate top merchants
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
      lastMonthSpent,
      daysRemaining: Math.max(0, daysRemaining),
    };

    // Generate insights using Gemini
    const prompt = buildInsightsPrompt(spendingData);
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Parse JSON response
    let insights: string[];
    try {
      // Extract JSON array from response
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        insights = JSON.parse(jsonMatch[0]);
      } else {
        insights = [response];
      }
    } catch {
      insights = [response];
    }

    return NextResponse.json({ insights });
  } catch (error) {
    console.error("AI insights error:", error);
    return NextResponse.json(
      { error: "Failed to generate insights" },
      { status: 500 }
    );
  }
}
