describe('Marketplace Discovery & Navigation E2E', () => {
  beforeEach(() => {
    cy.resetE2EDatabase();
    cy.clearLocalStorage();
    cy.intercept('GET', '/api/listings*').as('getListings');
    cy.visit('/');
    cy.wait('@getListings').its('response.statusCode').should('eq', 200);
  });

  it('displays seeded active and completed listings from the backend API', () => {
    cy.contains('Available Now (6)').should('be.visible');
    cy.contains('Completed / Sold (1)').should('be.visible');
    cy.contains('Intro to Java Programming (12th ed.)').should('be.visible');
    cy.contains('TI-84 Plus graphing calculator').should('be.visible');

    // Switch to Completed / Sold tab
    cy.contains('button', 'Completed / Sold').click();
    cy.contains('Scientific calculator and geometry set').should('be.visible');
    cy.contains('Intro to Java Programming (12th ed.)').should('not.exist');
  });

  it('searches listings by course code and filters by category and arrangement', () => {
    // Search by course code
    cy.get('input[placeholder*="Search textbooks, course codes"]').type('COMP122');
    cy.contains('Intro to Java Programming (12th ed.)').should('be.visible');
    cy.contains('IKEA desk, white').should('not.exist');

    // Reset all filters
    cy.contains('button', 'Reset All').click();
    cy.contains('IKEA desk, white').should('be.visible');

    // Filter by Listing Arrangement (Trade)
    cy.contains('label', 'Barter / Trade').click();
    cy.contains('Winter jacket (size M)').should('be.visible');
    cy.contains('Intro to Java Programming (12th ed.)').should('not.exist');

    // Reset and filter by Category pill
    cy.contains('button', 'Reset All').click();
    cy.contains('button', 'Electronics').click();
    cy.contains('TI-84 Plus graphing calculator').should('be.visible');
    cy.contains('IKEA desk, white').should('not.exist');
  });

  it('opens listing detail modal, toggles favorite, and sends a peer inquiry', () => {
    cy.intercept('GET', '/api/listings/*').as('getListingDetail');

    cy.contains('Intro to Java Programming (12th ed.)').click();
    cy.wait('@getListingDetail').its('response.statusCode').should('eq', 200);

    // Full seller info including email is loaded from GET /api/listings/:id
    cy.contains('Alex Chen').should('be.visible');
    cy.contains('alex.seed@my.centennialcollege.ca').should('be.visible');

    // Save favorite
    cy.get('button[aria-label="Toggle favorite"]').first().click();
    cy.contains('Saved to your favorites.').should('be.visible');

    // Submit peer offer inquiry
    cy.get('#modalMsg').type('Hi Alex, can we meet at Progress Campus library at 2 PM?');
    cy.contains('button', 'Send Verified Peer Request').click();
    cy.contains('Offer Sent to Peer!').should('be.visible');

    cy.contains('button', 'Return to Listings').click();
    cy.contains('Offer Sent to Peer!').should('not.exist');
  });

  it('navigates across Categories, How it Works, and Campus Safety views', () => {
    cy.get('header nav').contains('button', 'Categories').click();
    cy.contains('Centennial Marketplace Categories').should('be.visible');

    cy.get('header nav').contains('button', 'How it Works').click();
    cy.contains('How ColtCart Works for Centennial Students').should('be.visible');

    cy.get('header nav').contains('button', 'Campus Safety & Meetups').click();
    cy.contains('Campus Safe Meetup Zones & Directory').should('be.visible');
    cy.contains('button', 'Morningside Campus').click();
    cy.contains('755 Morningside Ave').should('be.visible');
  });
});
