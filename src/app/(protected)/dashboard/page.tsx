"use client";

import { useEffect, useState } from "react";
import { useMonth } from "@/components/month-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { ArrowDown, ArrowUp, TrendingUp, Wallet, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/supabase/types";
import { AIChat } from "@/components/ai-chat";

interface CategorySpending {
  category: Category;
  amount: number;
}

interface DashboardData {
  totalSpent: number;
  totalBudget: number;
  categoryBreakdown: CategorySpending[];
  topMerchants: { name: string; amount: number }[];
  lastMonthSpent: number;
}

export default function DashboardPage() {
  const { selectedMonth } = useMonth();
  const supabase = createClient();

  const [data, setData] = useState<DashboardData>({
    totalSpent: 0,
    totalBudget: 0,
    categoryBreakdown: [],
    topMerchants: [],
    lastMonthSpent: 0,
  });
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<string[]>([]);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const monthStart = format(startOfMonth(selectedMonth), "yyyy-MM-dd");
    const monthEnd = format(endOfMonth(selectedMonth), "yyyy-MM-dd");
    const lastMonthStart = format(startOfMonth(subMonths(selectedMonth, 1)), "yyyy-MM-dd");
    const lastMonthEnd = format(endOfMonth(subMonths(selectedMonth, 1)), "yyyy-MM-dd");

    // Fetch expenses for current month
    const { data: expenses } = await supabase
      .from("expenses")
      .select("*, categories(*)")
      .gte("date", monthStart)
      .lte("date", monthEnd);

    // Fetch expenses for last month (for comparison)
    const { data: lastMonthExpenses } = await supabase
      .from("expenses")
      .select("amount")
      .gte("date", lastMonthStart)
      .lte("date", lastMonthEnd);

    // Fetch budgets for current month
    const { data: budgets } = await supabase
      .from("budgets")
      .select("amount")
      .eq("month", monthStart);

    // Calculate totals
    const totalSpent = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
    const totalBudget = budgets?.reduce((sum, b) => sum + b.amount, 0) || 0;
    const lastMonthSpent = lastMonthExpenses?.reduce((sum, e) => sum + e.amount, 0) || 0;

    // Calculate category breakdown
    const categoryMap = new Map<string, { category: Category; amount: number }>();
    expenses?.forEach((e) => {
      const existing = categoryMap.get(e.category_id);
      if (existing) {
        existing.amount += e.amount;
      } else if (e.categories) {
        categoryMap.set(e.category_id, {
          category: e.categories as Category,
          amount: e.amount,
        });
      }
    });
    const categoryBreakdown = Array.from(categoryMap.values())
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // Calculate top merchants
    const merchantMap = new Map<string, number>();
    expenses?.forEach((e) => {
      if (e.merchant) {
        merchantMap.set(e.merchant, (merchantMap.get(e.merchant) || 0) + e.amount);
      }
    });
    const topMerchants = Array.from(merchantMap.entries())
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    setData({
      totalSpent,
      totalBudget,
      categoryBreakdown,
      topMerchants,
      lastMonthSpent,
    });
    setLoading(false);
  };

  const fetchInsights = async () => {
    setInsightsLoading(true);
    try {
      const response = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month: format(selectedMonth, "yyyy-MM-dd") }),
      });
      const data = await response.json();
      if (data.insights) {
        setInsights(data.insights);
      }
    } catch {
      console.error("Failed to fetch insights");
    } finally {
      setInsightsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    setInsights([]); // Clear insights when month changes (on-demand only)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth]);

  const remaining = data.totalBudget - data.totalSpent;
  const percentUsed = data.totalBudget > 0 ? (data.totalSpent / data.totalBudget) * 100 : 0;
  const trendPercent = data.lastMonthSpent > 0
    ? ((data.totalSpent - data.lastMonthSpent) / data.lastMonthSpent) * 100
    : 0;
  const trendUp = trendPercent > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview for {format(selectedMonth, "MMMM yyyy")}
        </p>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading dashboard...</div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">RM {data.totalSpent.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  {data.totalBudget > 0
                    ? `of RM ${data.totalBudget.toFixed(2)} budget`
                    : "No budget set"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Remaining</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${remaining >= 0 ? "text-green-600" : "text-red-600"}`}>
                  RM {Math.abs(remaining).toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {data.totalBudget > 0 ? `${percentUsed.toFixed(0)}% of budget used` : "Set budgets to track"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">vs Last Month</CardTitle>
                {trendUp ? (
                  <ArrowUp className="h-4 w-4 text-red-500" />
                ) : (
                  <ArrowDown className="h-4 w-4 text-green-500" />
                )}
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${trendUp ? "text-red-600" : "text-green-600"}`}>
                  {trendUp ? "+" : ""}{trendPercent.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  {data.lastMonthSpent > 0
                    ? `${trendUp ? "More" : "Less"} than last month`
                    : "No data from last month"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Top Category</CardTitle>
                <span className="text-lg">{data.categoryBreakdown[0]?.category?.icon || "📦"}</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data.categoryBreakdown[0]?.category?.name || "None"}
                </div>
                <p className="text-xs text-muted-foreground">
                  {data.categoryBreakdown[0]
                    ? `RM ${data.categoryBreakdown[0].amount.toFixed(2)}`
                    : "No expenses yet"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Category Breakdown & Top Merchants */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
                <CardDescription>Top 5 categories this month</CardDescription>
              </CardHeader>
              <CardContent>
                {data.categoryBreakdown.length === 0 ? (
                  <p className="text-center py-4 text-muted-foreground">No expenses yet</p>
                ) : (
                  <div className="space-y-4">
                    {data.categoryBreakdown.map(({ category, amount }) => (
                      <div key={category.id} className="flex items-center gap-4">
                        <span className="text-2xl">{category.icon}</span>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium">{category.name}</span>
                            <span className="text-sm text-muted-foreground">
                              RM {amount.toFixed(2)}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-secondary">
                            <div
                              className="h-2 rounded-full bg-primary"
                              style={{
                                width: `${(amount / data.totalSpent) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Merchants</CardTitle>
                <CardDescription>Where you spend the most</CardDescription>
              </CardHeader>
              <CardContent>
                {data.topMerchants.length === 0 ? (
                  <p className="text-center py-4 text-muted-foreground">
                    No merchants recorded yet
                  </p>
                ) : (
                  <div className="space-y-4">
                    {data.topMerchants.map((merchant, index) => (
                      <div key={merchant.name} className="flex items-center gap-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-sm font-medium">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <span className="text-sm font-medium">{merchant.name}</span>
                            <span className="text-sm text-muted-foreground">
                              RM {merchant.amount.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* AI Insights */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-xl">🤖</span> AI Budget Coach
                  </CardTitle>
                  <CardDescription>
                    Personalized insights based on your spending patterns
                  </CardDescription>
                </div>
                <AIChat selectedMonth={selectedMonth} />
              </div>
            </CardHeader>
            <CardContent>
              {insightsLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : insights.length > 0 ? (
                <div className="space-y-3 text-sm">
                  {insights.map((insight, index) => (
                    <p key={index}>• {insight}</p>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchInsights}
                    className="mt-4"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    Refresh Insights
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 text-center">
                  <p className="text-sm text-muted-foreground mb-4">
                    {data.totalSpent === 0
                      ? "Start tracking expenses to get personalized insights!"
                      : "Click below to generate AI-powered insights based on your spending."}
                  </p>
                  <Button
                    variant="outline"
                    onClick={fetchInsights}
                    disabled={data.totalSpent === 0}
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Insights
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
