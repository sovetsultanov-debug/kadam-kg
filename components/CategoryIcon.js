import { BookOpen, Footprints, Heart, Leaf, PawPrint, TriangleAlert } from "lucide-react";

const ICONS = { Leaf, Heart, Footprints, BookOpen, PawPrint, TriangleAlert };

// Иконка категории по её имени из CATEGORIES
export default function CategoryIcon({ name, size = 20, color }) {
  const Icon = ICONS[name] ?? Heart;
  return <Icon size={size} color={color} strokeWidth={1.8} aria-hidden="true" />;
}