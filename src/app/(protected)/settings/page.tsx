"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/supabase/types";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

const DEFAULT_CATEGORIES = [
  { name: "Food & Dining", icon: "🍜" },
  { name: "Transport", icon: "🚗" },
  { name: "Groceries", icon: "🛒" },
  { name: "Utilities", icon: "💡" },
  { name: "Shopping", icon: "🛍️" },
  { name: "Healthcare", icon: "🏥" },
  { name: "Entertainment", icon: "🎬" },
  { name: "Education", icon: "📚" },
  { name: "Other", icon: "📦" },
];

const EMOJI_CATEGORIES = {
  "Money & Finance": ["💰", "💵", "💳", "🏦", "📈", "💎", "🪙", "💸"],
  "Home & Living": ["🏠", "🛋️", "🔑", "🧹", "🪴", "🛏️", "🚿", "💡"],
  "Travel & Transport": ["✈️", "🚗", "🚌", "🚇", "🚕", "⛽", "🚲", "🛵"],
  "Tech & Electronics": ["📱", "💻", "🖥️", "🎮", "📷", "🎧", "⌚", "📺"],
  "Food & Drinks": ["🍕", "🍔", "☕", "🍷", "🍰", "🥗", "🍜", "🧋"],
  "Health & Fitness": ["🏋️", "🧘", "💊", "🏥", "🦷", "👁️", "💆", "🩺"],
  "Pets & Animals": ["🐕", "🐈", "🐠", "🐦", "🐹", "🦮", "🐾", "🦴"],
  "Entertainment": ["🎬", "🎵", "🎭", "🎨", "📚", "🎯", "🎪", "🎸"],
  "Other": ["📦", "🎁", "🛠️", "✂️", "📝", "🏷️", "⭐", "❤️"],
};

export default function SettingsPage() {
  const supabase = createClient();
  const [customCategories, setCustomCategories] = useState<Category[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("💰");
  const [emojiCategory, setEmojiCategory] = useState<keyof typeof EMOJI_CATEGORIES>("Money & Finance");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch custom categories
  useEffect(() => {
    async function fetchCategories() {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("is_default", false)
        .order("created_at", { ascending: false });

      if (error) {
        setError("Failed to load categories");
        console.error(error);
      } else {
        setCustomCategories(data || []);
      }
      setIsLoading(false);
    }

    fetchCategories();
  }, [supabase]);

  // Add new category
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    setIsAdding(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("You must be logged in");
      setIsAdding(false);
      return;
    }

    const { data, error } = await supabase
      .from("categories")
      .insert({
        name: newCategoryName.trim(),
        icon: selectedEmoji,
        user_id: user.id,
        is_default: false,
      })
      .select()
      .single();

    if (error) {
      setError("Failed to add category");
      console.error(error);
    } else if (data) {
      setCustomCategories([data, ...customCategories]);
      setNewCategoryName("");
      setSelectedEmoji("💰");
      setEmojiCategory("Money & Finance");
    }

    setIsAdding(false);
  };

  // Delete category
  const handleDeleteCategory = async (id: string) => {
    setDeletingId(id);
    setError(null);

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", id);

    if (error) {
      if (error.code === "23503") {
        setError("Cannot delete: category has expenses or budgets");
      } else {
        setError("Failed to delete category");
      }
      console.error(error);
    } else {
      setCustomCategories(customCategories.filter((c) => c.id !== id));
    }

    setDeletingId(null);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your custom categories and preferences
        </p>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Custom Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Categories</CardTitle>
          <CardDescription>
            Add your own expense categories
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : customCategories.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">
              No custom categories yet. Add one below!
            </p>
          ) : (
            customCategories.map((category) => (
              <div key={category.id} className="flex items-center gap-4">
                <span className="text-2xl">{category.icon}</span>
                <span className="flex-1 font-medium">{category.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleDeleteCategory(category.id)}
                  disabled={deletingId === category.id}
                >
                  {deletingId === category.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))
          )}

          <Separator />

          {/* Emoji Picker */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Label>Icon</Label>
              <span className="text-3xl">{selectedEmoji}</span>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-1 flex-wrap">
              {Object.keys(EMOJI_CATEGORIES).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setEmojiCategory(cat as keyof typeof EMOJI_CATEGORIES)}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    emojiCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80 text-muted-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Emoji Grid */}
            <div className="flex gap-1 flex-wrap p-2 bg-muted/30 rounded-lg">
              {EMOJI_CATEGORIES[emojiCategory].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedEmoji(emoji)}
                  className={`text-2xl p-2 rounded-lg transition-all ${
                    selectedEmoji === emoji
                      ? "bg-primary/20 ring-2 ring-primary scale-110"
                      : "hover:bg-muted hover:scale-105"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="categoryName" className="sr-only">
                Category Name
              </Label>
              <Input
                id="categoryName"
                placeholder="New category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
              />
            </div>
            <Button onClick={handleAddCategory} disabled={isAdding || !newCategoryName.trim()}>
              {isAdding ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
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
            {DEFAULT_CATEGORIES.map((category) => (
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
          <Button variant="outline" asChild>
            <a href="/api/export?format=csv" download>
              Download All Data (CSV)
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
