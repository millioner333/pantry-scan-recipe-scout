import { describe, it, expect } from "vitest";
import { offlineAllowed, isPreviewHost } from "@/lib/offline";

const live = {
  prod: true,
  hostname: "pantry-scan-recipe-scout.lovable.app",
  inIframe: false,
  search: "",
};
describe("Работа без интернета включается только в опубликованном приложении", () => {
  it("включается на опубликованном адресе и на своём домене", () => {
    expect(offlineAllowed(live)).toBe(true);
    expect(offlineAllowed({ ...live, hostname: "fridge.example.com" })).toBe(true);
    expect(offlineAllowed({ ...live, hostname: "preview-v2--shop.example.com" })).toBe(true);
  });
  it("не включается в предпросмотре, редакторе, разработке и во встроенном окне", () => {
    for (const hostname of [
      "id-preview--c50ede87-1512-4da5-9c17-2eff7754af2b.lovable.app",
      "id-preview-3--c50ede87-1512-4da5-9c17-2eff7754af2b.lovable.app",
      "preview--pantry-scan-recipe-scout.lovable.app",
      "project--c50ede87-1512-4da5-9c17-2eff7754af2b-dev.lovable.app",
      "abc.lovableproject.com",
      "lovableproject-dev.com",
      "x.beta.lovable.dev",
      "ID-PREVIEW--abc.gptengineer.run",
    ])
      expect(isPreviewHost(hostname), hostname).toBe(true);
    expect(offlineAllowed({ ...live, prod: false })).toBe(false);
    expect(offlineAllowed({ ...live, inIframe: true })).toBe(false);
  });
  it("выключается адресом с ?sw=off", () => {
    expect(offlineAllowed({ ...live, search: "?sw=off" })).toBe(false);
  });
});
