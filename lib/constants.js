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

// 1 час, 2 часа, 5 часов
export function hoursWord(n) {
  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return "час";
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return "часа";
  return "часов";
}

// Сколько часов нужно для сертификата
export const CERTIFICATE_HOURS = 25;