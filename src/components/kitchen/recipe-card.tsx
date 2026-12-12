import { useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Bookmark, Clock3, X, ChefHat, Plus, ArrowUpRight, Check } from "lucide-react";
import type { Recipe } from "@/lib/kitchen";
import { useKitchen } from "./kitchen-provider";
import toastAsset from "@/assets/toast.asset.json";
import bowlAsset from "@/assets/bowl.asset.json";
import pastaAsset from "@/assets/pasta.asset.json";
const images: Record<string, string> = {
  toast: toastAsset.url,
  bowl: bowlAsset.url,
  pasta: pastaAsset.url,
};
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content className="modal-content">
          <Dialog.Title className="modal-title">{title}</Dialog.Title>
          <Dialog.Description className="modal-description">{description}</Dialog.Description>
          <Dialog.Close className="modal-close" aria-label="Закрыть">
            <X size={20} />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function RecipeCard({ recipe, priority = false }: { recipe: Recipe; priority?: boolean }) {
  const [open, setOpen] = useState(false);
  const [mealType, setMealType] = useState<"Завтрак" | "Обед" | "Ужин" | "Перекус">("Завтрак");
  const k = useKitchen();
  const image = images[recipe.image];
  return (
    <>
      <article className="recipe-card">
        <div className="recipe-photo">
          <button
            className="photo-button"
            onClick={() => setOpen(true)}
            aria-label={`Открыть рецепт: ${recipe.title}`}
          >
            {image ? (
              <img
                src={image}
                alt={recipe.title}
                width={600}
                height={600}
                {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
              />
            ) : (
              <div className="recipe-illustration">
                <ChefHat size={62} strokeWidth={1} />
                <span>Из вашего холодильника</span>
              </div>
            )}
          </button>
          <span className="difficulty">{recipe.difficulty}</span>
          <button
            className={`bookmark-button ${recipe.saved ? "saved" : ""}`}
            aria-label={`${recipe.saved ? "Убрать из сохранённых" : "Сохранить"}: ${recipe.title}`}
            disabled={k.busy || !k.data}
            onClick={() => k.act({ action: "save", id: recipe.id })}
          >
            <Bookmark size={18} fill={recipe.saved ? "currentColor" : "none"} />
          </button>
        </div>
        <button className="recipe-title" onClick={() => setOpen(true)}>
          {recipe.title}
          <ArrowUpRight size={18} />
        </button>
        <div className="recipe-meta">
          <span>
            <Clock3 size={14} />
            {recipe.minutes} мин
          </span>
          <span className="meta-dot" />
          <span>{recipe.calories} ккал</span>
          <span className="portion">1 порция</span>
        </div>
      </article>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={recipe.title}
        description={recipe.description}
      >
        {image && (
          <img className="detail-photo" src={image} alt={recipe.title} width={600} height={300} />
        )}
        <div className="detail-nutrition">
          <span>
            <strong>{recipe.calories}</strong> ккал
          </span>
          <span>
            <strong>{recipe.protein}</strong> г белка
          </span>
          <span>
            <strong>{recipe.fat}</strong> г жиров
          </span>
          <span>
            <strong>{recipe.carbs}</strong> г углеводов
          </span>
        </div>
        <h3>Ингредиенты · 1 порция</h3>
        <ul className="ingredient-list">
          {recipe.ingredients.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
        <button
          className="text-button"
          disabled={k.busy}
          onClick={() => k.act({ action: "addShopping", names: recipe.ingredients })}
        >
          <Plus size={16} /> В список покупок
        </button>
        <h3>Как приготовить</h3>
        <ol className="step-list">
          {recipe.steps.map((s, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <p className="fine-print">
          Калории и БЖУ приблизительные. Учитывайте свои аллергии и проверяйте свежесть продуктов.
        </p>
        <label className="field-label" htmlFor={`meal-${recipe.id}`}>
          Приём пищи
        </label>
        <select
          id={`meal-${recipe.id}`}
          value={mealType}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "Завтрак" || v === "Обед" || v === "Ужин" || v === "Перекус") setMealType(v);
          }}
        >
          <option>Завтрак</option>
          <option>Обед</option>
          <option>Ужин</option>
          <option>Перекус</option>
        </select>
        <button
          className="primary-button full-width"
          disabled={k.busy}
          onClick={() => {
            k.act({ action: "meal", id: recipe.id, day: k.day, mealType });
          }}
        >
          <Check size={18} /> Я съел это · добавить в дневник
        </button>
      </Modal>
    </>
  );
}
