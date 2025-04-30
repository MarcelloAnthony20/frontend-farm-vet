import { defineConfig } from "cypress";

export default defineConfig({
  projectId: "dvc3tq",
  e2e: {
    baseUrl: "http://localhost:3000",

    // Caminho para arquivo de suporte (se necessário)
    supportFile: "cypress/support/e2e.ts",

    // Padrão de localização dos testes
    specPattern: "cypress/e2e/**/*.cy.{js,ts}",
    // Aqui você pode adicionar event listeners, se necessário futuramente
    //setupNodeEvents(on, config) {

      //return config;
    //},
  },
});
