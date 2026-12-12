// The only place that registers the offline worker. It never runs in Lovable previews, dev or
// iframes: a worker there keeps serving stale pages after the code changes.
const WORKER_PATH = "/sw.js";
const SCREENS = ["/", "/recipes", "/shopping", "/profile"];
const PREVIEW_ROOTS = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const DEV_LABEL = /^project--[a-z0-9-]+-dev$/;
const EDITOR_HOSTS = ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"];

export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (EDITOR_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return true;
  const root = PREVIEW_ROOTS.find((r) => host.endsWith(r));
  if (!root) return false;
  const label = host.slice(0, -root.length).split(".")[0] ?? "";
  return PREVIEW_LABEL.test(label) || DEV_LABEL.test(label);
}

export function offlineAllowed(where: {
  prod: boolean;
  hostname: string;
  inIframe: boolean;
  search: string;
}): boolean {
  if (!where.prod || where.inIframe || isPreviewHost(where.hostname)) return false;
  return new URLSearchParams(where.search).get("sw") !== "off";
}

function inIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

async function removeWorkers() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.allSettled(
    registrations
      .filter((r) => {
        const url = (r.active ?? r.waiting ?? r.installing)?.scriptURL;
        return !!url && new URL(url).pathname === WORKER_PATH;
      })
      .map((r) => r.unregister()),
  );
}

export async function setupOffline(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const allowed = offlineAllowed({
    prod: import.meta.env.PROD,
    hostname: window.location.hostname,
    inIframe: inIframe(),
    search: window.location.search,
  });
  if (!allowed) {
    await removeWorkers();
    return;
  }
  const registration = await navigator.serviceWorker.register(WORKER_PATH, { scope: "/" });
  await navigator.serviceWorker.ready;
  // The worker only keeps pages opened after it took control, so store the four screens now.
  try {
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    for (const path of new Set([window.location.pathname, ...SCREENS])) {
      if (!(await cache.match(path))) await cache.add(path);
    }
  } catch {
    // Offline start simply has fewer screens ready.
  }
}
