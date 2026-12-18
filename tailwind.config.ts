import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#002C8C",
          light: "#3972EC",
          soft: "#EEF4FF",
        },
        accent: {
          DEFAULT: "#F79108",
        },
      },
    },
  },
  plugins: [],
};
export default config;
