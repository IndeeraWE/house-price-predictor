import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative paths, so the site also works in a subfolder such as
  // https://username.github.io/house-price-predictor/
  base: "./",
  // Always use the port the backend allows by default (see ALLOWED_ORIGINS).
  server: { port: 5173, strictPort: true },
});
