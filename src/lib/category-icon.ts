import {
  BookOpen,
  Dumbbell,
  Gamepad2,
  Laptop,
  Shirt,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";

export function getCategoryIcon(slug: string) {
  const value = slug.toLowerCase();
  if (value.includes("electronics") || value.includes("phone") || value.includes("tech")) {
    return Laptop;
  }
  if (value.includes("clothing") || value.includes("apparel") || value.includes("fashion")) {
    return Shirt;
  }
  if (value.includes("kitchen") || value.includes("home") || value.includes("cook")) {
    return UtensilsCrossed;
  }
  if (value.includes("beauty") || value.includes("cosmetic")) {
    return Sparkles;
  }
  if (value.includes("book") || value.includes("stationery")) {
    return BookOpen;
  }
  if (value.includes("sport") || value.includes("outdoor") || value.includes("fitness")) {
    return Dumbbell;
  }
  if (value.includes("toy") || value.includes("game")) {
    return Gamepad2;
  }
  return Sparkles;
}
