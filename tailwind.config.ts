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
        athar: {
          umber: "#231F20",
          sand: "#FAF8F5",
          sandWarm: "#F5EFE6",
          crimson: "#A32B38",
          ochre: "#C89D54",
          sage: "#8DAD73",
        },
      },
    },
  },
  plugins: [],
};

export default config;
