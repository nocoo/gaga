import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "d51a8fde361e4be31db17d8c56737c1f",
  worker: {
    name: "gagaya",
    compatibilityDate: "2026-09-05",
    workersDev: false,
    previewUrls: false,
    assets: {
      notFoundHandling: "none",
    },
    domains: ["gaga.hexly.ai"],
  },
});
