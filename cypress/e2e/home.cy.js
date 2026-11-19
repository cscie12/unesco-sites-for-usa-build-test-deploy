// END-TO-END TESTS: a real browser loads the BUILT site and clicks around.
// 1. npm run build
// 2. npm run preview          (in one terminal)
// 3. npm run cy:open          (in another terminal: interactive)
//    or just: npm run e2e     (does 2 + headless run for you)

// WAIT FOR VUE: Astro sends the page as plain HTML first, then loads Vue
// and "hydrates" the <NearestSites client:load> island (attaches the click
// and change handlers). Until that happens the button is just a picture of
// a button -- clicking it does nothing. On a fast laptop hydration finishes
// before Cypress clicks; on a slower GitHub runner it sometimes doesn't, and
// the test fails "randomly". Astro removes the island's `ssr` attribute when
// hydration is done, so we wait for that before touching the controls.
function waitForVue() {
  cy.get('astro-island').should('not.have.attr', 'ssr');
}

describe('UNESCO US home page', () => {
  it('lists every site in the table', () => {
    cy.visit('/');
    cy.get('[data-cy="site-count"]').should('have.text', '27');
    cy.get('[data-cy="site-table"] tbody tr').should('have.length', 27);
    cy.screenshot('home-page-initial-load');
  });

  it('shows the closest sites to a chosen city', () => {
    cy.visit('/');
    waitForVue();
    cy.get('[data-cy="city-select"]').select('Seattle, WA');
    cy.get('[data-cy="results"] li').should('have.length', 5);
    // SCREENSHOT: taken AFTER the assertion above, so the 5 results are
    // guaranteed to be on screen. Saved to:
    //   cypress/screenshots/home.cy.js/seattle-results.png
    cy.screenshot('seattle-results');
    cy.get('[data-cy="results"] li').first().should('contain', 'Olympic National Park');
  });

  // LEVEL UP: fake the browser's geolocation so the test never sees
  // a permission popup and always gets the same answer.
  it('uses the visitor location (stubbed)', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.geolocation, 'getCurrentPosition').callsFake((success) => {
          success({ coords: { latitude: 35.2, longitude: -111.7 } }); // Flagstaff, AZ
        });
      },
    });
    waitForVue();
    cy.get('[data-cy="use-location"]').click();
    cy.get('[data-cy="results"] li').first().should('contain', 'Grand Canyon');
    cy.screenshot('flagstaff-az-results');
  });

  it('explains what to do when location is blocked', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.geolocation, 'getCurrentPosition').callsFake((success, error) => {
          error({ code: 1, message: 'User denied Geolocation' });
        });
      },
    });
    waitForVue();
    cy.get('[data-cy="use-location"]').click();
    cy.get('[data-cy="status"]').should('contain', 'Pick a city');
    cy.screenshot('location-denied');
  });
});
