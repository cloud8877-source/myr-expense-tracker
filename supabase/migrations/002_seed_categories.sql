-- Seed default categories for Malaysian expense tracking
-- These categories have user_id = NULL so they're visible to all users

INSERT INTO categories (user_id, name, icon, is_default) VALUES
  (NULL, 'Food & Dining', '🍜', true),
  (NULL, 'Transport', '🚗', true),
  (NULL, 'Groceries', '🛒', true),
  (NULL, 'Utilities', '💡', true),
  (NULL, 'Shopping', '🛍️', true),
  (NULL, 'Healthcare', '🏥', true),
  (NULL, 'Entertainment', '🎬', true),
  (NULL, 'Education', '📚', true),
  (NULL, 'Other', '📦', true);
