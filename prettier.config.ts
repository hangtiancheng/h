import type { Config } from "prettier";

const config: Config & { tailwindStylesheet: string } = {
  tailwindStylesheet: "./src/styles.css",
  plugins: ["prettier-plugin-tailwindcss"],
};

export default config;
