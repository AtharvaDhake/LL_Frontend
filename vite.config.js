import process from "node:process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": process.env.LL_API_PROXY || "http://127.0.0.1:9000" } },
  preview: { proxy: { "/api": process.env.LL_API_PROXY || "http://127.0.0.1:9000" } },
});
