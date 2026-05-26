import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#201915",
        muted: "#746b64",
        canvas: "#f8f4ee",
        line: "#e4ddd6",
        brand: "#b45309",
        green: "#0f766e",
        amber: "#f4c95d",
      },
      borderRadius: {
        card: "8px",
      },
      boxShadow: {
        soft: "0 22px 70px rgba(32, 25, 21, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
