import { CATEGORIES, REGIONS } from "./constants";

// Проверка данных мероприятия. Возвращает список ошибок (пустой = всё ок).
export function validateEvent(e) {
  const errors = [];
  const title = String(e.title ?? "").trim();

  if (title.length < 3 || title.length > 120) errors.push("Название: от 3 до 120 символов");
  if (!CATEGORIES.some((c) => c.value === e.category)) errors.push("Неизвестная категория");
  if (!["offline", "online"].includes(e.format)) errors.push("Формат: offline или online");
  if (!REGIONS.includes(e.region)) errors.push("Неизвестный регион");
  if (!String(e.location ?? "").trim()) errors.push("Укажи место");
  if (Number.isNaN(Date.parse(e.event_date))) errors.push("Неверная дата");
  if (!Number.isInteger(e.hours) || e.hours < 1 || e.hours > 24) errors.push("Часы: от 1 до 24");
  if (!Number.isInteger(e.max_volunteers) || e.max_volunteers < 1) errors.push("Мест: минимум 1");

  return errors;
}

export const STATUSES = ["pending", "approved", "rejected", "completed"];