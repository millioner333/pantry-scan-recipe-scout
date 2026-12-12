import { describe, it, expect } from "vitest";
import {
  nutritionTotal,
  calorieProgress,
  dailyTip,
  generatedSchema,
  type Meal,
} from "@/lib/kitchen";
const meal = (calories: number, extra: Partial<Meal> = {}): Meal => ({
  id: "test",
  owner_id: "owner",
  recipe_id: null,
  title: "Тост",
  calories,
  protein: 10,
  fat: 5,
  carbs: 20,
  meal_type: "Завтрак",
  eaten_on: "2026-12-12",
  created_at: "2026-12-12",
  ...extra,
});
describe("Правила дневника питания", () => {
  it("считает общий дневной калораж и БЖУ всех съеденных блюд", () => {
    expect(nutritionTotal([meal(340), meal(480)])).toEqual({
      calories: 820,
      protein: 20,
      fat: 10,
      carbs: 40,
    });
  });
  it("не записывает калории, пока блюдо не съедено", () => {
    expect(nutritionTotal([])).toEqual({ calories: 0, protein: 0, fat: 0, carbs: 0 });
  });
  it("ограничивает кольцо цели 100 процентами, но не сумму калорий", () => {
    expect(calorieProgress(2400, 2000)).toBe(100);
    expect(nutritionTotal([meal(2400)]).calories).toBe(2400);
    expect(calorieProgress(500, 2000)).toBe(25);
  });
  it("советует овощи только на основе записанных блюд", () => {
    expect(dailyTip([meal(340)], []).title).toBe("Немного больше овощей");
    expect(dailyTip([meal(340, { title: "Салат с огурцом" })], []).title).toBe(
      "Вы на хорошем пути",
    );
    expect(dailyTip([], []).title).toBe("Маленькие шаги — большая забота");
  });
  it("требует ровно 10 рецептов от ИИ", () => {
    const r = {
      title: "Омлет",
      description: "Завтрак",
      calories: 200,
      protein: 12,
      fat: 10,
      carbs: 5,
      minutes: 10,
      difficulty: "Простой",
      ingredients: ["Яйца"],
      steps: ["Приготовьте омлет"],
    };
    expect(
      generatedSchema.safeParse({
        ingredients: ["Яйца"],
        recipes: Array.from({ length: 10 }, () => r),
      }).success,
    ).toBe(true);
    expect(generatedSchema.safeParse({ ingredients: ["Яйца"], recipes: [r] }).success).toBe(false);
  });
});
