export default {
  "{apps,packages}/*/**/*.{js,mjs,ts,tsx}": [
    "eslint --fix --max-warnings 0",
    "prettier --write",
  ],
  "!(*.{js,mjs,ts,tsx})": "prettier --ignore-unknown --write",
  "tooling/**/*.{js,mjs,ts,tsx}": "prettier --write",
};
