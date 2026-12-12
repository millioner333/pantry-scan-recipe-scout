import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, ShoppingBag, Trash2, Check, ArrowRight } from "lucide-react";
import { useKitchen, LoadingKitchen } from "@/components/kitchen/kitchen-provider";
export const Route = createFileRoute("/shopping")({
  head: () => ({
    meta: [
      { title: "Покупки — FridgeAI" },
      { name: "description", content: "Личный список продуктов и история покупок." },
      { property: "og:title", content: "Покупки — FridgeAI" },
      { property: "og:description", content: "Покупайте только то, что нужно." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ShoppingPage,
});
function ShoppingPage() {
  const k = useKitchen();
  const [name, setName] = useState("");
  const pending = k.data?.shopping.filter((s) => !s.checked) ?? [];
  const bought = k.data?.shopping.filter((s) => s.checked) ?? [];
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">НИЧЕГО НЕ ЗАБЫТЬ</span>
          <h1>Только нужное. Всё под рукой.</h1>
          <p>Ваш список покупок — от идеи до полной корзины.</p>
        </div>
        <span className="page-symbol">
          <ShoppingBag size={30} strokeWidth={1.2} />
        </span>
      </div>
      <div className="shopping-layout">
        <section className="surface-card">
          <h2>
            Список покупок <span className="count-badge">{pending.length}</span>
          </h2>
          <form
            className="shopping-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) {
                k.act({ action: "addShopping", names: [name.trim()] });
                setName("");
              }
            }}
          >
            <input
              aria-label="Новый продукт"
              placeholder="Что нужно купить?"
              value={name}
              maxLength={200}
              onChange={(e) => setName(e.target.value)}
            />
            <button className="primary-button" disabled={k.busy || !k.data || !name.trim()}>
              <Plus size={18} />
              <span>Добавить</span>
            </button>
          </form>
          {k.loading ? (
            <LoadingKitchen />
          ) : !pending.length ? (
            <div className="empty-state">
              <ShoppingBag size={42} strokeWidth={1} />
              <h3>Всё есть. Или почти всё.</h3>
              <p>
                Добавьте продукты вручную
                <br />
                или из понравившегося рецепта.
              </p>
            </div>
          ) : (
            <div className="shopping-list">
              {pending.map((s) => (
                <div className="shopping-row" key={s.id}>
                  <button
                    role="checkbox"
                    aria-checked={false}
                    className="check-button"
                    aria-label={`Куплено: ${s.name}`}
                    disabled={k.busy}
                    onClick={() => k.act({ action: "checkShopping", id: s.id, checked: true })}
                  />
                  <span>{s.name}</span>
                  <button
                    className="icon-button"
                    aria-label={`Удалить продукт: ${s.name}`}
                    disabled={k.busy}
                    onClick={() => k.act({ action: "deleteShopping", id: s.id })}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {bought.length > 0 && (
            <>
              <h3 className="bought-heading">
                Уже в корзине <span>{bought.length}</span>
              </h3>
              <div className="shopping-list bought">
                {bought.map((s) => (
                  <div className="shopping-row" key={s.id}>
                    <button
                      role="checkbox"
                      aria-checked={true}
                      className="check-button checked"
                      aria-label={`Куплено: ${s.name}`}
                      disabled={k.busy}
                      onClick={() => k.act({ action: "checkShopping", id: s.id, checked: false })}
                    >
                      <Check size={14} />
                    </button>
                    <span>{s.name}</span>
                    <button
                      className="icon-button"
                      aria-label={`Удалить продукт: ${s.name}`}
                      disabled={k.busy}
                      onClick={() => k.act({ action: "deleteShopping", id: s.id })}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {k.data?.hasMoreShopping && k.canLoadMore && (
            <button className="primary-button full-width" onClick={k.loadMore}>
              Показать ещё покупки
            </button>
          )}
        </section>
        <aside className="shopping-aside">
          <span className="eyebrow">УМНАЯ ПРИВЫЧКА</span>
          <h2>
            Сначала загляните
            <br />в холодильник.
          </h2>
          <p>Планируйте блюда из того, что уже есть. Меньше лишних покупок, больше вкусных идей.</p>
          <Link className="text-link" to="/">
            Вернуться на главную <ArrowRight size={16} />
          </Link>
          <div className="bag-illustration">
            <ShoppingBag size={115} strokeWidth={0.8} />
            <span>Меньше лишнего.</span>
          </div>
        </aside>
      </div>
    </>
  );
}
