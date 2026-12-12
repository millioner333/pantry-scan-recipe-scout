import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
export type Recipe = Database["public"]["Tables"]["kitchen_recipes"]["Row"];
export type Meal = Database["public"]["Tables"]["kitchen_meals"]["Row"];
export type ShoppingItem = Database["public"]["Tables"]["kitchen_shopping"]["Row"];
export const daySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => !Number.isNaN(Date.parse(v)), "Неверная дата");
export const recipeSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(400),
  calories: z.number().int().min(1).max(5000),
  protein: z.number().min(0).max(300),
  fat: z.number().min(0).max(300),
  carbs: z.number().min(0).max(600),
  minutes: z.number().int().min(1).max(240),
  difficulty: z.enum(["Простой", "Средний", "Сложный"]),
  ingredients: z.array(z.string().max(200)).min(1).max(20),
  steps: z.array(z.string().max(500)).min(1).max(12),
});
export const generatedSchema = z.object({
  ingredients: z.array(z.string().max(80)).max(40),
  recipes: z.array(recipeSchema).length(10),
});
export function localDay() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function nutritionTotal(meals: Pick<Meal, "calories" | "protein" | "fat" | "carbs">[]) {
  return meals.reduce(
    (t, m) => ({
      calories: t.calories + m.calories,
      protein: t.protein + Number(m.protein),
      fat: t.fat + Number(m.fat),
      carbs: t.carbs + Number(m.carbs),
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 },
  );
}
export function calorieProgress(total: number, goal: number) {
  return Math.min(100, Math.max(0, (total / goal) * 100));
}
export function dailyTip(meals: Meal[], recipes: Recipe[]) {
  if (!meals.length)
    return {
      title: "Маленькие шаги — большая забота",
      text: "Добавьте первое блюдо в дневник. Здесь появятся подсказки на основе вашего питания.",
    };
  const foods = meals
    .flatMap((m) => recipes.find((r) => r.id === m.recipe_id)?.ingredients ?? [m.title])
    .join(" ")
    .toLowerCase();
  if (!/томат|помидор|огур|морков|броккол|шпинат|овощ|капуст|салат/.test(foods))
    return {
      title: "Немного больше овощей",
      text: "В записанных блюдах пока нет овощей. Добавьте к следующему приёму пищи свежий салат.",
    };
  return {
    title: "Вы на хорошем пути",
    text: "В сегодняшних блюдах есть овощи. Продолжайте разнообразить питание и не забывайте пить воду.",
  };
}
