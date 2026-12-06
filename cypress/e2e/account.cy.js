describe('Account Management E2E', () => {
  beforeEach(() => {
    cy.resetE2EDatabase();
    cy.clearLocalStorage();
  });

  it('displays My Listings from the backend and updates student profile', () => {
    cy.loginViaApi();
    cy.intercept('GET', '/api/listings/my').as('getMyListings');
    cy.intercept('PUT', '/api/users/*').as('updateUser');

    cy.visit('/');
    cy.wait('@getMyListings').its('response.statusCode').should('eq', 200);

    // Navigate to Account view
    cy.get('header').contains('button', 'Alex Chen').click();
    cy.contains('button', 'My Account & Listings').click();

    // Alex Chen owns 3 seeded listings (2 active + 1 sold)
    cy.contains('My Listings (3)').should('be.visible');
    cy.contains('Intro to Java Programming (12th ed.)').should('be.visible');
    cy.contains('Scientific calculator and geometry set').should('be.visible');

    // Edit profile
    cy.contains('button', 'Edit Profile').click();
    cy.get('#editProfileName').clear().type('Alex Chen Updated');
    cy.get('#editProfileProgram').clear().type('Computer Programming & Analysis');
    cy.contains('button', 'Save Changes').click();

    cy.wait('@updateUser').its('response.statusCode').should('eq', 200);
    cy.contains('Profile updated successfully.').should('be.visible');
    cy.contains('h1', 'Alex Chen Updated').should('be.visible');

    // Persists after reload
    cy.reload();
    cy.get('header').contains('Alex Chen Updated').should('be.visible');
  });

  it('deletes a student account along with their listings', () => {
    cy.intercept('POST', '/api/auth/register').as('registerReq');
    cy.intercept('POST', '/api/listings').as('createListing');
    cy.intercept('DELETE', '/api/users/*').as('deleteUser');

    // Register a fresh student
    cy.visit('/');
    cy.contains('button', 'Student Login').click();
    cy.contains('button', 'Create Student Account').click();
    cy.get('#fullName').type('Temp Student');
    cy.get('#studentEmail').type('temp.delete@my.centennialcollege.ca');
    cy.get('#academicProgram').select('SET');
    cy.get('#signupPassword').type('secret123');
    cy.contains('button', 'Create ColtCart Account').click();
    cy.wait('@registerReq').its('response.statusCode').should('eq', 201);

    // Create a listing under Temp Student
    cy.get('header').contains('button', 'Post a Listing').click();
    cy.get('#listingTitle').type('Disposable E2E Lamp');
    cy.get('#priceInput').type('15');
    cy.get('#listingDescription').type('Lamp that should be deleted with the user account.');
    cy.contains('button', '+ Publish Listing Now').click();
    cy.wait('@createListing').its('response.statusCode').should('eq', 201);
    cy.contains('Disposable E2E Lamp').should('be.visible');

    // Delete the account
    cy.get('header').contains('button', 'Temp Student').click();
    cy.contains('button', 'My Account & Listings').click();
    cy.on('window:confirm', () => true);
    cy.contains('button', 'Delete Account').click();

    cy.wait('@deleteUser').its('response.statusCode').should('eq', 200);
    cy.contains('Your account and listings have been deleted.').should('be.visible');
    cy.contains('Access ColtCart Portal').should('be.visible');

    // Return to marketplace and verify the deleted user's listing is gone
    cy.contains('button', 'Back to Marketplace').click();
    cy.contains('Intro to Java Programming (12th ed.)').should('be.visible');
    cy.contains('Disposable E2E Lamp').should('not.exist');
  });
});
