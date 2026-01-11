"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMonth } from "@/components/month-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Plus, Pencil, Trash2, Download } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ExpenseForm } from "@/components/expense-form";
import type { ExpenseWithCategory } from "@/lib/supabase/types";
import { toast } from "sonner";

function ExpensesContent() {
  const { selectedMonth } = useMonth();
  const supabase = createClient();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [expenses, setExpenses] = useState<ExpenseWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseWithCategory | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const exportToCSV = useCallback(() => {
    if (expenses.length === 0) {
      toast.error("No expenses to export");
      return;
    }

    const headers = ["Date", "Category", "Merchant", "Amount (RM)"];
    const rows = expenses.map((e) => [
      format(new Date(e.date), "yyyy-MM-dd"),
      e.categories?.name || "Uncategorized",
      e.merchant || "",
      e.amount.toFixed(2),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expenses-${format(selectedMonth, "yyyy-MM")}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Expenses exported successfully");
  }, [expenses, selectedMonth]);

  // Handle ?export=true query param
  useEffect(() => {
    if (searchParams.get("export") === "true" && !loading && expenses.length > 0) {
      exportToCSV();
      router.replace("/expenses");
    }
  }, [searchParams, loading, expenses, exportToCSV, router]);

  const fetchExpenses = async () => {
    setLoading(true);
    const start = format(startOfMonth(selectedMonth), "yyyy-MM-dd");
    const end = format(endOfMonth(selectedMonth), "yyyy-MM-dd");

    const { data, error } = await supabase
      .from("expenses")
      .select("*, categories(*)")
      .gte("date", start)
      .lte("date", end)
      .order("date", { ascending: false });

    if (error) {
      toast.error("Failed to load expenses");
    } else {
      setExpenses(data as ExpenseWithCategory[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchExpenses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, refreshKey]);

  const handleDelete = async () => {
    if (!deleteId) return;

    const { error } = await supabase.from("expenses").delete().eq("id", deleteId);
    if (error) {
      toast.error("Failed to delete expense");
    } else {
      toast.success("Expense deleted");
      setRefreshKey((k) => k + 1);
    }
    setDeleteId(null);
  };

  const handleEdit = (expense: ExpenseWithCategory) => {
    setEditingExpense(expense);
    setFormOpen(true);
  };

  const handleAdd = () => {
    setEditingExpense(null);
    setFormOpen(true);
  };

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
          <p className="text-muted-foreground">
            Manage your expenses for {format(selectedMonth, "MMMM yyyy")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToCSV} disabled={expenses.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Add Expense
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {loading ? "Loading..." : `RM ${totalSpent.toFixed(2)}`}
          </CardTitle>
          <CardDescription>
            {expenses.length} expense{expenses.length !== 1 ? "s" : ""} this month
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading expenses...</div>
          ) : expenses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No expenses for this month. Click &quot;Add Expense&quot; to get started.
            </div>
          ) : (
            <div className="space-y-2">
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{expense.categories?.icon || "📦"}</span>
                    <div>
                      <p className="font-medium">
                        {expense.merchant || expense.categories?.name || "Expense"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {expense.categories?.name} • {format(new Date(expense.date), "d MMM yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-semibold">RM {expense.amount.toFixed(2)}</p>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(expense)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => setDeleteId(expense.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ExpenseForm
        open={formOpen}
        onOpenChange={setFormOpen}
        expense={editingExpense}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this expense? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={<div className="text-center py-8 text-muted-foreground">Loading...</div>}>
      <ExpensesContent />
    </Suspense>
  );
}
