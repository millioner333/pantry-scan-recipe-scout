import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  UserRound,
  ShieldCheck,
  MonitorSmartphone,
  Smartphone,
  Bookmark,
  Flame,
  ArrowUpRight,
} from "lucide-react";
import { useKitchen, LoadingKitchen } from "@/components/kitchen/kitchen-provider";
export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Профиль — FridgeAI" },
      { name: "description", content: "Настройте вашу личную кухню и цель питания." },
      { property: "og:title", content: "Профиль — FridgeAI" },
      { property: "og:description", content: "Ваша кухня, ваши привычки." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});
function InstallCard() {
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
  }, []);
  if (installed) return null;
  return (
    <section className="surface-card info-card" data-testid="install-card">
      <Smartphone size={25} strokeWidth={1.4} />
      <h3>Установите FridgeAI на телефон</h3>
      <p>
        iPhone: откройте в Safari, нажмите «Поделиться» и выберите «На экран „Домой“». Android: в
        меню браузера выберите «Установить приложение». FridgeAI появится среди ваших приложений и
        будет открываться на весь экран, а сохранённые рецепты и список покупок — и без сети.
      </p>
      <p>На iPhone установленное приложение начинает с новой кухни — отдельно от Safari.</p>
    </section>
  );
}
function ProfilePage() {
  const k = useKitchen();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(2000);
  useEffect(() => {
    if (k.data) {
      setName(k.data.profile.name);
      setGoal(k.data.profile.calorie_goal);
    }
  }, [k.data?.profile.name, k.data?.profile.calorie_goal]);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ВСЁ НАЧИНАЕТСЯ С ВАС</span>
          <h1>Ваша кухня. Ваши привычки.</h1>
          <p>Немного настроек — больше заботы о себе.</p>
        </div>
        <span className="page-symbol">
          <UserRound size={30} strokeWidth={1.2} />
        </span>
      </div>
      {k.loading ? (
        <LoadingKitchen />
      ) : (
        <div className="profile-layout">
          <section className="surface-card">
            <div className="profile-intro">
              <span className="large-avatar">
                {k.data?.profile.name.slice(0, 1).toUpperCase() || (
                  <UserRound size={32} strokeWidth={1.2} />
                )}
              </span>
              <div>
                <h2>{k.data?.profile.name || "Ваша личная кухня"}</h2>
                <p>Рады, что вы здесь.</p>
              </div>
            </div>
            <form
              className="profile-form"
              onSubmit={(e) => {
                e.preventDefault();
                k.act({ action: "profile", name, goal });
              }}
            >
              <label className="field-label" htmlFor="profile-name">
                Как к вам обращаться?
              </label>
              <input
                id="profile-name"
                placeholder="Ваше имя"
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <label className="field-label" htmlFor="calorie-goal">
                Дневная цель калорий
              </label>
              <div className="input-suffix">
                <input
                  id="calorie-goal"
                  type="number"
                  min={800}
                  max={6000}
                  step={1}
                  required
                  value={goal}
                  onChange={(e) => setGoal(Number(e.target.value))}
                />
                <span>ккал</span>
              </div>
              <p className="fine-print">
                2000 ккал — начальный ориентир, не персональная рекомендация. Установите цель,
                согласованную со специалистом.
              </p>
              <button className="primary-button" disabled={k.busy || !k.data}>
                Сохранить настройки <ArrowUpRight size={17} />
              </button>
            </form>
          </section>
          <div className="profile-side">
            <div className="profile-stats">
              <div>
                <Bookmark size={20} />
                <strong>{k.data?.recipes.filter((r) => r.saved).length ?? 0}</strong>
                <span>Сохранено рецептов</span>
              </div>
              <div>
                <Flame size={20} />
                <strong>{k.data?.meals.length ?? 0}</strong>
                <span>Блюд за выбранный день</span>
              </div>
            </div>
            <InstallCard />
            <section className="surface-card info-card">
              <ShieldCheck size={25} strokeWidth={1.4} />
              <h3>Личное остаётся личным</h3>
              <p>
                Дневник хранится в Lovable Cloud и доступен только через этот браузер. Удаление
                файлов cookie или смена устройства создаст новую кухню. Вход и синхронизация пока не
                подключены.
              </p>
            </section>
            <section className="surface-card info-card">
              <MonitorSmartphone size={25} strokeWidth={1.4} />
              <h3>Подстраивается под вас</h3>
              <p>
                Светлая или тёмная тема — автоматически, как на вашем устройстве. Удобно и на
                телефоне, и на большом экране.
              </p>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
