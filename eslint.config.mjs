import nextVitals from "eslint-config-next/core-web-vitals";

export default [
  ...nextVitals,
  { ignores: [".contentlayer/**", "scratch/**", "studio/node_modules/**"] },
];
