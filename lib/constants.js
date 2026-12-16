// Категории мероприятий: значение в базе → название, цвет, иконка
export const CATEGORIES = [
  { value: "ecology", label: "Экология", color: "#10b981", icon: "Leaf" },
  { value: "social", label: "Соц. помощь", color: "#f43f5e", icon: "Heart" },
  { value: "sport", label: "Спорт", color: "#8b5cf6", icon: "Footprints" },
  { value: "education", label: "Образование", color: "#3b82f6", icon: "BookOpen" },
  { value: "animals", label: "Животные", color: "#f59e0b", icon: "PawPrint" },
  { value: "emergency", label: "ЧС", color: "#f97316", icon: "TriangleAlert" },
];

export const REGIONS = [
  "Бишкек",
  "Чуйская обл.",
  "Иссык-Куль",
  "Ош",
  "Нарын",
  "Талас",
  "Джалал-Абад",
  "Баткен",
];

export const FORMATS = [
  { value: "", label: "Все" },
  { value: "offline", label: "Офлайн" },
  { value: "online", label: "Онлайн" },
];

export const SORTS = [
  { value: "date", label: "Дата" },
  { value: "hours", label: "Часы" },
  { value: "spots", label: "Места" },
];

export function getCategory(value) {
  return CATEGORIES.find((c) => c.value === value) ?? CATEGORIES[1];
}