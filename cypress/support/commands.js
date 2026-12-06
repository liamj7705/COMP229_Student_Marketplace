// Custom Cypress commands for ColtCart E2E tests

/**
 * Resets the isolated E2E in-memory database back to the clean seeded state.
 * Safe no-op if running interactively against a non-E2E dev server.
 */
Cypress.Commands.add('resetE2EDatabase', () => {
  cy.request({
    method: 'POST',
    url: '/api/e2e/reset',
    failOnStatusCode: false,
  });
});

/**
 * Logs in via the backend API and stores the JWT token in localStorage,
 * then visits the app with an active authenticated session.
 */
Cypress.Commands.add(
  'loginViaApi',
  (email = 'alex.seed@my.centennialcollege.ca', password = 'password123') => {
    cy.request('POST', '/api/auth/login', { email, password }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.token).to.be.a('string');
      window.localStorage.setItem('coltcart_token_v1', res.body.token);
    });
  }
);
