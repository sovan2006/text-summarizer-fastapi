import { defineConfig, defineContainer, exports } from "cf/config";
import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };

const summarizerContainer = defineContainer({
  name: "text-summarizer-container",
  schedulingPolicy: "durable-object",
  observability: { enabled: true },
  images: {
    base: {
      dockerfile: "./Dockerfile",
      buildVars: {
        VITE_API_BASE_URL: "/",
      },
    },
  },
});

export default defineConfig({
  worker: {
    name: "summariq-ai",
    compatibilityDate: "2026-12-18",
    entrypoint,
    observability: { enabled: true },
    exports: {
      SummarizerContainer: exports.durableObject({
        storage: "sqlite",
        container: summarizerContainer,
      }),
    },
  },
  containers: [summarizerContainer],
});
