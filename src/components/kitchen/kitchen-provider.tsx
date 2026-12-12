import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  Home,
  BookOpen,
  ShoppingBag,
  UserRound,
  Refrigerator,
  ArrowUpRight,
  LoaderCircle,
  WifiOff,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { getKitchen, kitchenAction } from "@/lib/kitchen.functions";
import { localDay } from "@/lib/kitchen";
type KitchenData = Awaited<ReturnType<typeof getKitchen>>;
type Action = NonNullable<Parameters<typeof kitchenAction>[0]>["data"];
const COPY_KEY = "fridgeai:kitchen-copy";
type KitchenCopy = { day: string; data: KitchenData };
function readCopy(): KitchenCopy | null {
  try {
    const raw = window.localStorage.getItem(COPY_KEY);
    return raw ? (JSON.parse(raw) as KitchenCopy) : null;
  } catch {
    return null;
  }
}
type KitchenContext = {
  data: KitchenData | undefined;
  day: string;
  setDay: (d: string) => void;
  act: (a: Action) => void;
  busy: boolean;
  offline: boolean;
  loadMore: () => void;
  canLoadMore: boolean;
  loading: boolean;
  error: string | null;
};
const Context = createContext<KitchenContext | null>(null);
export function useKitchen() {
  const c = useContext(Context);
  if (!c) throw new Error("Kitchen provider missing");
  return c;
}
export function KitchenProvider({ children }: { children: ReactNode }) {
  const [day, setDay] = useState("");
  const [limit, setLimit] = useState(50);
  const [copy, setCopy] = useState<KitchenCopy | null>(null);
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setDay(localDay());
    setCopy(readCopy());
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const fetchKitchen = useServerFn(getKitchen);
  const action = useServerFn(kitchenAction);
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["kitchen", day, limit],
    queryFn: () => fetchKitchen({ data: { day, limit } }),
    enabled: !!day,
    retry: false,
  });
  // Cloud stays the source of truth; the device keeps a read-only copy of the last answer.
  useEffect(() => {
    if (!query.data || !day) return;
    const next = { day, data: query.data };
    setCopy(next);
    try {
      window.localStorage.setItem(COPY_KEY, JSON.stringify(next));
    } catch {
      // Storage is full or blocked: offline simply shows less.
    }
  }, [query.data, day]);
  const unreachable = !online || query.isError;
  const saved =
    !query.data && unreachable && copy
      ? { ...copy.data, meals: copy.day === day ? copy.data.meals : [] }
      : undefined;
  const data = query.data ?? saved;
  const mutation = useMutation({
    mutationFn: (a: Action) => action({ data: a }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["kitchen"] });
      toast.success("Сохранено");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <Context.Provider
      value={{
        data,
        day,
        setDay,
        act: (a) => {
          if (!online) {
            toast.error("Нет сети. Изменения можно внести после подключения.");
            return;
          }
          mutation.mutate(a);
        },
        busy: mutation.isPending,
        offline: !online,
        loadMore: () => setLimit((v) => Math.min(1000, v + 50)),
        canLoadMore: limit < 1000,
        loading: !data && !unreachable,
        error: saved ? null : (query.error?.message ?? null),
      }}
    >
      <div className="app-shell">
        <header className="app-header">
          <Link to="/" className="brand" aria-label="FridgeAI — главная">
            <span className="brand-mark">
              <Refrigerator size={24} strokeWidth={1.6} />
            </span>
            Fridge<span className="brand-ai">AI</span>
          </Link>
          <span className="header-note">Меньше думать. Вкуснее жить.</span>
          <Link to="/profile" className="avatar" aria-label="Открыть профиль">
            {data?.profile.name.slice(0, 1).toUpperCase() || <UserRound size={20} />}
          </Link>
        </header>
        <main className="main-content">
          {saved ? (
            <div role="status" className="offline-banner" data-testid="offline-banner">
              <WifiOff size={16} />
              <span>Нет сети. Показана сохранённая копия — изменения недоступны.</span>
            </div>
          ) : !online && !data ? (
            <div role="alert" className="error-banner">
              Нет подключения к интернету. Откройте приложение в сети хотя бы один раз.
            </div>
          ) : (
            query.error && (
              <div role="alert" className="error-banner">
                {query.error.message}{" "}
                <button onClick={() => void query.refetch()}>Повторить</button>
              </div>
            )
          )}
          {children}
        </main>
        <footer className="app-footer">
          <span>
            <Refrigerator size={15} /> FridgeAI
          </span>
          <p>Хорошая еда начинается с того, что уже есть.</p>
          <span data-testid="storage-status">
            {query.isSuccess ? "Личная кухня" : saved ? "Без сети" : "Подключение…"}{" "}
            <ArrowUpRight size={14} />
          </span>
        </footer>
        <nav className="bottom-nav" aria-label="Основная навигация">
          {(
            [
              { to: "/", label: "Главная", icon: Home },
              { to: "/recipes", label: "Рецепты", icon: BookOpen },
              { to: "/shopping", label: "Покупки", icon: ShoppingBag },
              { to: "/profile", label: "Профиль", icon: UserRound },
            ] as const
          ).map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              activeProps={{ className: "nav-item active" }}
              inactiveProps={{ className: "nav-item" }}
            >
              <Icon size={21} strokeWidth={1.7} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "var(--card)",
            color: "var(--foreground)",
            borderColor: "var(--border)",
          },
        }}
      />
    </Context.Provider>
  );
}
export function LoadingKitchen() {
  return (
    <div className="loading-state">
      <LoaderCircle className="spin" size={22} />
      <span>Готовим вашу кухню…</span>
    </div>
  );
}
