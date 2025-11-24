import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

const srcPath = "./src/modules/*";
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: [
      `${srcPath}/tests/**/*.test.ts`,
      `${srcPath}/tests/**/*.spec.ts`,
    ],
    globals: true,
    reporters: "verbose",
    coverage: {
      enabled: true,
      provider: "v8",
      reportsDirectory: "./coverage",
      reporter: ["text", "json", "html"],
    },
  },
});
