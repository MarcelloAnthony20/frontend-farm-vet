/**
 * Helper para autenticação nos testes E2E
 * 
 * Usuários disponíveis nos seeds:
 * - admin@farmvet.com / admin123 (Administrador Principal)
 * - gestor1@farmvet.com / gestor123 (Gestor Operacional)
 * - gestor2@farmvet.com / gestor456 (Gestor Supervisão)
 * 
 * Uso nos testes:
 * ```typescript
 * import { authenticate } from '../../support/auth-helper';
 * 
 * beforeEach(() => {
 *   authenticate();
 *   cy.visit('/fornecedores');
 * });
 * ```
 */

export const authenticate = (
  email: string = 'admin@farmvet.com',
  password: string = 'admin123'
) => {
  const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
  
  cy.request({
    method: 'POST',
    url: `${apiUrl}/auth/login`,
    body: { email, password },
    failOnStatusCode: false
  }).then((response) => {
    if (response.status === 200 && response.body.token) {
      // Armazenar token no localStorage antes de visitar páginas
      window.localStorage.setItem('authToken', response.body.token);
      if (response.body.user) {
        window.localStorage.setItem('user', JSON.stringify(response.body.user));
      }
    }
  });
};
