import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}", "./content/**/*.{json,md}"],
  theme: { extend: {} },
  plugins: []
};
export default config;
