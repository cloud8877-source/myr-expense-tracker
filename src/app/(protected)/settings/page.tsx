"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2 } from "lucide-react";

export default function SettingsPage() {
  // TODO: Fetch real data from Supabase
  const customCategories = [
    { id: "1", name: "Subscriptions", icon: "📱" },
    { id: "2", name: "Travel", icon: "✈️" },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your custom categories and preferences
        </p>
      </div>

      {/* Custom Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Categories</CardTitle>
          <CardDescription>
            Add your own expense categories
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {customCategories.map((category) => (
            <div key={category.id} className="flex items-center gap-4">
              <span className="text-2xl">{category.icon}</span>
              <span className="flex-1 font-medium">{category.name}</span>
              <Button variant="ghost" size="icon" className="text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <Separator />

          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="categoryName" className="sr-only">
                Category Name
              </Label>
              <Input id="categoryName" placeholder="New category name" />
            </div>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Default Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Default Categories</CardTitle>
          <CardDescription>
            Built-in categories that cannot be removed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: "Food & Dining", icon: "🍜" },
              { name: "Transport", icon: "🚗" },
              { name: "Groceries", icon: "🛒" },
              { name: "Utilities", icon: "💡" },
              { name: "Shopping", icon: "🛍️" },
              { name: "Healthcare", icon: "🏥" },
              { name: "Entertainment", icon: "🎬" },
              { name: "Education", icon: "📚" },
              { name: "Other", icon: "📦" },
            ].map((category) => (
              <div key={category.name} className="flex items-center gap-3 p-2">
                <span className="text-xl">{category.icon}</span>
                <span className="text-sm">{category.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export Data */}
      <Card>
        <CardHeader>
          <CardTitle>Export Data</CardTitle>
          <CardDescription>
            Download your expense data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline">
            Download All Data (CSV)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
