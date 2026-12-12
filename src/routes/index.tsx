import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Flame,
  Sun,
  Sunrise,
  Moon,
  Plus,
  Leaf,
  Utensils,
  Trash2,
  CalendarDays,
} from "lucide-react";
import { useKitchen, LoadingKitchen } from "@/components/kitchen/kitchen-provider";
import { Scanner } from "@/components/kitchen/scanner";
import { RecipeCard } from "@/components/kitchen/recipe-card";
import { nutritionTotal, calorieProgress, dailyTip } from "@/lib/kitchen";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FridgeAI — ваша личная кухня" },
      {
        name: "description",
        content:
          "Готовьте из того, что есть. Рецепты из холодильника, дневник питания и список покупок.",
      },
      { property: "og:title", content: "FridgeAI — ваша личная кухня" },
      {
        property: "og:description",
        content: "Одно фото. Десять рецептов. Меньше думать — вкуснее жить.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});
function HomePage() {
  const k = useKitchen();
  const total = nutritionTotal(k.data?.meals ?? []);
  const goal = k.data?.profile.calorie_goal ?? 2000;
  const progress = calorieProgress(total.calories, goal);
  const saved = k.data?.recipes.filter((r) => r.saved) ?? [];
  const recipes = (saved.length ? saved : (k.data?.recipes ?? [])).slice(0, 3);
  const tip = dailyTip(k.data?.meals ?? [], k.data?.recipes ?? []);
  const date = k.day
    ? new Date(`${k.day}T12:00:00`).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        weekday: "long",
      })
    : "Ваш день";
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ПРОСТО. ВКУСНО. ПО-ВАШЕМУ.</span>
          <h1>
            {k.data?.profile.name
              ? `${k.data.profile.name}, ваша кухня.`
              : "Хороший день начинается здесь."}
          </h1>
          <p>Немного заботы о себе. И что-нибудь вкусное.</p>
        </div>
        <label className="date-pill">
          <CalendarDays size={16} />
          <span>{date}</span>
          <input
            type="date"
            aria-label="Дата дневника"
            value={k.day}
            onChange={(e) => {
              if (e.target.value) k.setDay(e.target.value);
            }}
          />
        </label>
      </div>
      <div className="overview-grid">
        <section className="calorie-card">
          <div className="card-heading">
            <span>
              <Flame size={17} strokeWidth={1.7} /> Питание сегодня
            </span>
            <Link to="/profile" aria-label="Изменить цель калорий">
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="calorie-main">
            <div>
              <span className="small-label">Вы съели</span>
              <div className="calorie-number" data-testid="calorie-total">
                {total.calories.toLocaleString("ru-RU")}
                <span>ккал</span>
              </div>
              <p>из {goal.toLocaleString("ru-RU")} ккал в день</p>
              <span className="remaining-pill">
                {total.calories > goal
                  ? `Выше цели на ${total.calories - goal}`
                  : `Ещё ${goal - total.calories}`}{" "}
                ккал
              </span>
            </div>
            <div className="calorie-ring">
              <svg
                viewBox="0 0 140 140"
                aria-label={`${Math.round(progress)}% дневной цели`}
                role="img"
              >
                <circle cx="70" cy="70" r="58" className="ring-track" />
                <circle
                  cx="70"
                  cy="70"
                  r="58"
                  className="ring-progress"
                  strokeDasharray={`${progress * 3.644} 364.4`}
                />
              </svg>
              <span>
                <Utensils size={23} strokeWidth={1.5} />
                <strong>
                  {Math.round(progress)}
                  <small>%</small>
                </strong>
                <small>дневной цели</small>
              </span>
            </div>
          </div>
          <div className="macro-row">
            {[
              { name: "Белки", value: total.protein, cls: "protein" },
              { name: "Жиры", value: total.fat, cls: "fat" },
              { name: "Углеводы", value: total.carbs, cls: "carbs" },
            ].map((m) => (
              <div key={m.name}>
                <span>
                  <i className={m.cls} />
                  {m.name}
                </span>
                <strong>
                  {Math.round(m.value)} <small>г</small>
                </strong>
                <div className="macro-track">
                  <i
                    style={{
                      width: `${Math.min(100, (m.value / (m.name === "Углеводы" ? 250 : 80)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
        <Scanner />
      </div>
      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ЧТО ПРИГОТОВИМ?</span>
            <h2>{saved.length ? "Ваши любимые рецепты" : "Вдохновение на сегодня"}</h2>
          </div>
          <Link to="/recipes" className="text-link">
            Все рецепты <ArrowRight size={17} />
          </Link>
        </div>
        {k.loading ? (
          <LoadingKitchen />
        ) : (
          <div className="recipe-grid">
            {recipes.map((r, i) => (
              <RecipeCard key={r.id} recipe={r} priority={i === 0} />
            ))}
          </div>
        )}
        {!saved.length && (
          <p className="section-note">
            Сохраняйте понравившиеся рецепты — здесь будет ваша личная подборка.
          </p>
        )}
      </section>
      <div className="bottom-grid">
        <section className="journal-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">БЕЗ ЛИШНИХ УСИЛИЙ</span>
              <h2>Ваш день на тарелке</h2>
            </div>
            <span className="small-label">{k.data?.meals.length ?? 0} записей</span>
          </div>
          <div className="meal-slots">
            {(
              [
                { name: "Завтрак", icon: Sunrise },
                { name: "Обед", icon: Sun },
                { name: "Ужин", icon: Moon },
              ] as const
            ).map(({ name, icon: Icon }) => {
              const meals = k.data?.meals.filter((m) => m.meal_type === name) ?? [];
              return (
                <div className="meal-slot" key={name}>
                  <span className="meal-icon">
                    <Icon size={20} strokeWidth={1.5} />
                  </span>
                  <h3>{name}</h3>
                  {meals.length ? (
                    <>
                      <strong>
                        {nutritionTotal(meals).calories} <small>ккал</small>
                      </strong>
                      {meals.map((m) => (
                        <div className="meal-entry" key={m.id}>
                          <span>{m.title}</span>
                          <button
                            aria-label={`Удалить из дневника: ${m.title}`}
                            disabled={k.busy}
                            onClick={() => k.act({ action: "deleteMeal", id: m.id })}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </>
                  ) : (
                    <>
                      <p>Пока ничего</p>
                      <Link to="/recipes" className="add-meal">
                        <Plus size={14} /> Добавить
                      </Link>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          {k.data?.meals
            .filter((m) => m.meal_type === "Перекус")
            .map((m) => (
              <div className="snack-entry" key={m.id}>
                <span>
                  Перекус · {m.title} · {m.calories} ккал
                </span>
                <button
                  className="icon-button"
                  aria-label={`Удалить из дневника: ${m.title}`}
                  onClick={() => k.act({ action: "deleteMeal", id: m.id })}
                  disabled={k.busy}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
        </section>
        <aside className="tip-card">
          <span className="tip-icon">
            <Leaf size={23} strokeWidth={1.4} />
          </span>
          <span className="eyebrow">МАЛЕНЬКИЙ СОВЕТ</span>
          <h3>{tip.title}</h3>
          <p>{tip.text}</p>
          <span className="tip-footer">
            С заботой, FridgeAI <span>✧</span>
          </span>
        </aside>
      </div>
      <div className="closing-note">
        <span>✧</span>
        <p>
          Не идеальный рацион.
          <br />
          <strong>Просто чуть лучше каждый день.</strong>
        </p>
      </div>
    </>
  );
}
