import { describe, expect, it } from "vitest";
import { getCategory, hoursWord } from "../lib/constants";
import { validateEvent } from "../lib/validate";

describe("hoursWord — склонение слова «час»", () => {
  it.each([
    [1, "час"], [21, "час"],
    [2, "часа"], [4, "часа"], [23, "часа"],
    [5, "часов"], [11, "часов"], [12, "часов"], [14, "часов"], [25, "часов"],
  ])("%i → %s", (n, word) => {
    expect(hoursWord(n)).toBe(word);
  });
});

describe("getCategory", () => {
  it("находит категорию по значению", () => {
    expect(getCategory("ecology").label).toBe("Экология");
  });
  it("для неизвестной отдаёт запасную, а не падает", () => {
    expect(getCategory("unknown")).toBeDefined();
  });
});

describe("validateEvent — проверка мероприятия", () => {
  const good = {
    title: "Субботник в парке",
    category: "ecology",
    format: "offline",
    region: "Бишкек",
    location: "Парк Ата-Тюрк",
    event_date: "2026-12-25T10:00:00+06:00",
    hours: 3,
    max_volunteers: 10,
  };

  it("правильное мероприятие проходит", () => {
    expect(validateEvent(good)).toEqual([]);
  });
  it("короткое название — ошибка", () => {
    expect(validateEvent({ ...good, title: "аб" })).toContain("Название: от 3 до 120 символов");
  });
  it("чужая категория — ошибка", () => {
    expect(validateEvent({ ...good, category: "hack" })).toContain("Неизвестная категория");
  });
  it("часы вне 1–24 — ошибка", () => {
    expect(validateEvent({ ...good, hours: 100 })).toContain("Часы: от 1 до 24");
  });
  it("0 мест — ошибка", () => {
    expect(validateEvent({ ...good, max_volunteers: 0 })).toContain("Мест: минимум 1");
  });
  it("неверная дата — ошибка", () => {
    expect(validateEvent({ ...good, event_date: "завтра" })).toContain("Неверная дата");
  });
});