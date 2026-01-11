"use client";

import { useEffect, useState } from "react";
import { useMonth } from "@/components/month-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type { Category, Budget } from "@/lib/supabase/types";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

interface BudgetWithSpent {
  category: Category;
  budget: Budget | null;
  spent: number;
}

export default function BudgetsPage() {
  const { selectedMonth } = useMonth();
  const supabase = createClient();

  const [budgetData, setBudgetData] = useState<BudgetWithSpent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    const monthStart = format(startOfMonth(selectedMonth), "yyyy-MM-dd");
    const monthEnd = format(endOfMonth(selectedMonth), "yyyy-MM-dd");

    // Fetch categories
    const { data: categories } = await supabase
      .from("categories")
      .select("*")
      .order("name");

    // Fetch budgets for this month
    const { data: budgets } = await supabase
      .from("budgets")
      .select("*")
      .eq("month", monthStart);

    // Fetch expenses for this month grouped by category
    const { data: expenses } = await supabase
      .from("expenses")
      .select("category_id, amount")
      .gte("date", monthStart)
      .lte("date", monthEnd);

    // Calculate spent per category
    const spentByCategory: Record<string, number> = {};
    expenses?.forEach((e) => {
      spentByCategory[e.category_id] = (spentByCategory[e.category_id] || 0) + e.amount;
    });

    // Combine data
    const combined: BudgetWithSpent[] = (categories || []).map((category) => ({
      category,
      budget: budgets?.find((b) => b.category_id === category.id) || null,
      spent: spentByCategory[category.id] || 0,
    }));

    setBudgetData(combined);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, refreshKey]);

  const handleSaveBudget = async (categoryId: string) => {
    const amount = parseFloat(editValue);
    if (isNaN(amount) || amount < 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const monthStart = format(startOfMonth(selectedMonth), "yyyy-MM-dd");
    const existing = budgetData.find((b) => b.category.id === categoryId)?.budget;

    if (existing) {
      // Update existing budget
      const { error } = await supabase
        .from("budgets")
        .update({ amount })
        .eq("id", existing.id);
      if (error) {
        toast.error("Failed to update budget");
      } else {
        toast.success("Budget updated");
      }
    } else {
      // Create new budget
      const { error } = await supabase.from("budgets").insert({
        user_id: user.id,
        category_id: categoryId,
        amount,
        month: monthStart,
      });
      if (error) {
        toast.error("Failed to set budget");
      } else {
        toast.success("Budget set");
      }
    }

    setEditingId(null);
    setRefreshKey((k) => k + 1);
  };

  const startEdit = (categoryId: string, currentAmount: number | null) => {
    setEditingId(categoryId);
    setEditValue(currentAmount?.toString() || "");
  };

  const totalBudget = budgetData.reduce((sum, b) => sum + (b.budget?.amount || 0), 0);
  const totalSpent = budgetData.reduce((sum, b) => sum + b.spent, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
        <p className="text-muted-foreground">
          Set and track your category budgets for {format(selectedMonth, "MMMM yyyy")}
        </p>
      </div>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Overview</CardTitle>
          <CardDescription>Total budget vs actual spending</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              RM {totalSpent.toFixed(2)} / RM {totalBudget.toFixed(2)}
            </span>
            <span className="text-sm text-muted-foreground">
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
            </span>
          </div>
          <Progress
            value={totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0}
            className="h-3"
          />
        </CardContent>
      </Card>

      {/* Category Budgets */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading budgets...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgetData.map(({ category, budget, spent }) => {
            const budgetAmount = budget?.amount || 0;
            const remaining = budgetAmount - spent;
            const percentUsed = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;
            const isOverBudget = remaining < 0;
            const isEditing = editingId === category.id;

            return (
              <Card
                key={category.id}
                className={cn(isOverBudget && "border-red-500 bg-red-50 dark:bg-red-950/20")}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-3xl">{category.icon}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold">{category.name}</h3>
                      {isEditing ? (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-muted-foreground">RM</span>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="h-8 w-24"
                            autoFocus
                          />
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleSaveBudget(category.id)}
                          >
                            <Check className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => setEditingId(null)}
                          >
                            <X className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      ) : (
                        <button
                          className="text-sm text-muted-foreground hover:text-foreground cursor-pointer"
                          onClick={() => startEdit(category.id, budget?.amount || null)}
                        >
                          {budgetAmount > 0
                            ? `Budget: RM ${budgetAmount.toFixed(2)}`
                            : "Click to set budget"}
                        </button>
                      )}
                    </div>
                    {budgetAmount > 0 && (
                      <div
                        className={cn(
                          "text-right",
                          isOverBudget ? "text-red-600" : "text-green-600"
                        )}
                      >
                        <p className="font-semibold">
                          {isOverBudget ? "-" : ""}RM {Math.abs(remaining).toFixed(2)}
                        </p>
                        <p className="text-xs">{isOverBudget ? "over budget" : "remaining"}</p>
                      </div>
                    )}
                  </div>
                  {budgetAmount > 0 && (
                    <>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Spent: RM {spent.toFixed(2)}</span>
                        <span>{Math.round(percentUsed)}%</span>
                      </div>
                      <Progress
                        value={Math.min(percentUsed, 100)}
                        className={cn("h-2", isOverBudget && "[&>div]:bg-red-500")}
                      />
                    </>
                  )}
                  {budgetAmount === 0 && spent > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Spent: RM {spent.toFixed(2)} (no budget set)
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
