import { defineConfig } from "cypress";

export default defineConfig({
  projectId: 'dvc3tq',
  e2e: {
    baseUrl: 'http://localhost:3000',
  },
});
