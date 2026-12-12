import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Search, Bookmark, ChefHat } from "lucide-react";
import { useKitchen, LoadingKitchen } from "@/components/kitchen/kitchen-provider";
import { RecipeCard } from "@/components/kitchen/recipe-card";
import { Scanner } from "@/components/kitchen/scanner";
export const Route = createFileRoute("/recipes")({
  validateSearch: z.object({
    q: z.string().optional(),
    difficulty: z.string().optional(),
    saved: z.boolean().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Рецепты — FridgeAI" },
      {
        name: "description",
        content: "Ваши любимые рецепты и десять идей из продуктов в холодильнике.",
      },
      { property: "og:title", content: "Рецепты — FridgeAI" },
      { property: "og:description", content: "Готовьте из того, что уже есть." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecipesPage,
});
function RecipesPage() {
  const k = useKitchen();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const difficulty = ["Простой", "Средний", "Сложный"].includes(search.difficulty ?? "")
    ? search.difficulty
    : "";
  const recipes =
    k.data?.recipes.filter(
      (r) =>
        (!search.saved || r.saved) &&
        (!difficulty || r.difficulty === difficulty) &&
        (!search.q || r.title.toLowerCase().includes(search.q.toLowerCase())),
    ) ?? [];
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ВАША КОЛЛЕКЦИЯ ВКУСОВ</span>
          <h1>Есть идея. Есть рецепт.</h1>
          <p>От быстрого завтрака до маленького кулинарного приключения.</p>
        </div>
        <span className="page-symbol">
          <ChefHat size={32} strokeWidth={1.2} />
        </span>
      </div>
      <div className="recipe-toolbar">
        <label className="search-field">
          <Search size={18} />
          <input
            aria-label="Поиск рецептов"
            placeholder="Найти что-нибудь вкусное…"
            value={search.q ?? ""}
            onChange={(e) =>
              void navigate({
                search: (prev) => ({ ...prev, q: e.target.value || undefined }),
                replace: true,
              })
            }
          />
        </label>
        <button
          className={`filter-button ${search.saved ? "selected" : ""}`}
          onClick={() => void navigate({ search: (prev) => ({ ...prev, saved: !prev.saved }) })}
        >
          <Bookmark size={16} /> Сохранённые
        </button>
      </div>
      <div className="filter-chips">
        {["Все", "Простой", "Средний", "Сложный"].map((d) => (
          <button
            key={d}
            className={(difficulty || "Все") === d ? "selected" : ""}
            onClick={() =>
              void navigate({
                search: (prev) => ({ ...prev, difficulty: d === "Все" ? undefined : d }),
              })
            }
          >
            {d === "Простой"
              ? "Простые"
              : d === "Средний"
                ? "Средние"
                : d === "Сложный"
                  ? "Сложные"
                  : d}
          </button>
        ))}
        <span>{recipes.length} рецептов</span>
      </div>
      {k.loading ? (
        <LoadingKitchen />
      ) : recipes.length ? (
        <div className="recipe-grid collection-grid">
          {recipes.map((r, i) => (
            <RecipeCard key={r.id} recipe={r} priority={i === 0} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Bookmark size={36} strokeWidth={1} />
          <h2>{search.saved ? "Ваша коллекция начинается здесь" : "Ничего не нашлось"}</h2>
          <p>
            {search.saved
              ? "Нажмите закладку на понравившемся рецепте."
              : "Попробуйте другое название или уберите фильтры."}
          </p>
        </div>
      )}
      {k.data?.hasMoreRecipes && k.canLoadMore && (
        <button className="primary-button full-width" onClick={k.loadMore}>
          Показать ещё рецепты
        </button>
      )}
      <div className="section-block">
        <Scanner compact />
      </div>
    </>
  );
}
