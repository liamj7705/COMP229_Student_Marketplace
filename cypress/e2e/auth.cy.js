describe('Student Authentication E2E', () => {
  beforeEach(() => {
    cy.resetE2EDatabase();
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('rejects registration with a non-Centennial email', () => {
    cy.contains('button', 'Student Login').click();
    cy.contains('button', 'Create Student Account').click();

    cy.get('#fullName').type('Outside User');
    cy.get('#studentEmail').type('outside@gmail.com');
    cy.get('#academicProgram').select('SET');
    cy.get('#signupPassword').type('secret123');
    cy.contains('button', 'Create ColtCart Account').click();

    cy.contains('Registration is strictly limited to @my.centennialcollege.ca').should('be.visible');
  });

  it('registers a new Centennial student, persists session on reload, and signs out', () => {
    cy.intercept('POST', '/api/auth/register').as('registerReq');
    cy.intercept('GET', '/api/auth/me').as('meReq');

    cy.contains('button', 'Student Login').click();
    cy.contains('button', 'Create Student Account').click();

    cy.get('#fullName').type('Maya Lin');
    cy.get('#studentEmail').type('maya.e2e@my.centennialcollege.ca');
    cy.get('#academicProgram').select('CP');
    cy.get('#signupPassword').type('secret123');
    cy.contains('button', 'Create ColtCart Account').click();

    cy.wait('@registerReq').its('response.statusCode').should('eq', 201);
    cy.contains('Account created! Welcome to ColtCart, Maya Lin.').should('be.visible');
    cy.get('header').contains('Maya Lin').should('be.visible');

    // Session should persist across full page reload via GET /api/auth/me
    cy.reload();
    cy.wait('@meReq').its('response.statusCode').should('eq', 200);
    cy.get('header').contains('Maya Lin').should('be.visible');

    // Sign out from profile menu
    cy.get('header').contains('button', 'Maya Lin').click();
    cy.contains('button', 'Sign Out').click();
    cy.contains('Access ColtCart Portal').should('be.visible');
  });

  it('shows an error on wrong password and succeeds with valid seeded credentials', () => {
    cy.intercept('POST', '/api/auth/login').as('loginReq');

    cy.contains('button', 'Student Login').click();
    cy.get('#loginEmail').type('alex.seed@my.centennialcollege.ca');
    cy.get('#loginPassword').type('wrongpassword');
    cy.contains('button', 'Access ColtCart Portal').click();

    cy.wait('@loginReq').its('response.statusCode').should('eq', 401);
    cy.contains('Invalid email or password').should('be.visible');

    // Retry with valid password
    cy.get('#loginPassword').clear().type('password123');
    cy.contains('button', 'Access ColtCart Portal').click();

    cy.wait('@loginReq').its('response.statusCode').should('eq', 200);
    cy.get('header').contains('Alex Chen').should('be.visible');
  });

  it('supports Instant Demo Student Sign-In', () => {
    cy.contains('button', 'Student Login').click();
    cy.contains('button', 'Instant Demo Student Sign-In').click();

    cy.get('header').contains('Alex Chen').should('be.visible');
    cy.contains('Signed in as Alex Chen').should('be.visible');
  });
});
