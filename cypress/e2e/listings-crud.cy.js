describe('Listings CRUD Lifecycle E2E', () => {
  beforeEach(() => {
    cy.resetE2EDatabase();
    cy.clearLocalStorage();
  });

  it('redirects guests to login when clicking Post a Listing', () => {
    cy.visit('/');
    cy.get('header').contains('button', 'Post a Listing').click();
    cy.contains('Please sign in with your Centennial email to post a listing.').should('be.visible');
    cy.contains('Access ColtCart Portal').should('be.visible');
  });

  it('creates a sale listing, marks it sold, and deletes it via the backend API', () => {
    cy.loginViaApi();
    cy.intercept('POST', '/api/listings').as('createListing');
    cy.intercept('PUT', '/api/listings/*').as('updateListing');
    cy.intercept('DELETE', '/api/listings/*').as('deleteListing');

    cy.visit('/');
    cy.get('header').contains('Alex Chen').should('be.visible');

    // Open Create Listing view
    cy.get('header').contains('button', 'Post a Listing').click();
    cy.contains('List an Item or Service').should('be.visible');

    // Fill out a Sale Textbook listing
    cy.get('#listingTitle').type('COMP 229 Express & React Guide');
    cy.get('#courseCodeField').type('COMP229');
    cy.get('#isbnField').type('9780134685991');
    cy.get('#priceInput').type('35');
    cy.get('#listingDescription').type(
      'Clean study guide with Express, MongoDB, and React examples. Used for one semester.'
    );

    cy.contains('button', '+ Publish Listing Now').click();
    cy.wait('@createListing').its('response.statusCode').should('eq', 201);

    // Appears live on marketplace and persists after reload
    cy.contains('COMP 229 Express & React Guide').should('be.visible');
    cy.reload();
    cy.contains('COMP 229 Express & React Guide').should('be.visible');

    // Open detail modal as owner and mark as Sold
    cy.contains('COMP 229 Express & React Guide').click();
    cy.contains('button', 'Mark Sold').click();
    cy.wait('@updateListing').its('response.statusCode').should('eq', 200);
    cy.contains('Listing marked as sold.').should('be.visible');

    // Verify it moved to Completed / Sold tab
    cy.contains('button', 'Completed / Sold').click();
    cy.contains('COMP 229 Express & React Guide').should('be.visible');

    // Open detail modal again and delete the listing
    cy.contains('COMP 229 Express & React Guide').click();
    cy.contains('button', 'Delete').click();
    cy.wait('@deleteListing').its('response.statusCode').should('eq', 200);
    cy.contains('Listing permanently deleted.').should('be.visible');

    // Confirm deletion persists after reload
    cy.reload();
    cy.contains('button', 'Completed / Sold').click();
    cy.contains('COMP 229 Express & React Guide').should('not.exist');
  });

  it('creates a trade listing with locked $0 price and marks it traded', () => {
    cy.loginViaApi();
    cy.intercept('POST', '/api/listings').as('createListing');
    cy.intercept('PUT', '/api/listings/*').as('updateListing');

    cy.visit('/');
    // Wait until the session is restored, otherwise the app treats us as a guest
    cy.get('header').contains('Alex Chen').should('be.visible');
    cy.get('header').contains('button', 'Post a Listing').click();

    // Select Trade listing type
    cy.contains('button', 'Trade').click();
    cy.get('#priceInput').should('be.disabled').and('have.value', '0.00');

    cy.get('#listingTitle').type('USB-C Multiport Hub');
    cy.contains('button', 'Electronics').click();
    cy.get('#tradeForInput').type('Scientific calculator or wireless mouse');
    cy.get('#listingDescription').type('Works with MacBook and Windows laptops, HDMI + 3x USB-A.');

    cy.contains('button', '+ Publish Listing Now').click();
    cy.wait('@createListing').its('response.statusCode').should('eq', 201);

    // The list re-renders after publishing, so find the card again before clicking it
    cy.contains('USB-C Multiport Hub').should('be.visible');
    cy.contains('USB-C Multiport Hub').click();
    cy.contains('button', 'Mark Traded').click();
    cy.wait('@updateListing').its('response.statusCode').should('eq', 200);
    cy.contains('Listing marked as traded.').should('be.visible');
  });
});
