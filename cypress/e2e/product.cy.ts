describe("Admin Dashboard E2E", () => {
  beforeEach(() => {
    cy.login();
  });

  it("add product", () => {
    cy.visit("http://localhost:5173/dashboard/products");
    cy.url().should("include", "/dashboard/products");
    cy.get("button#add-product").click();

    // Fill in basic product information
    cy.get("input[name=name_en]").type("Test Product");
    cy.get("input[name=name_fr]").type("Test Product");

        // Handle image upload
    cy.get('[data-testid="file-upload"]').selectFile(
      "cypress/fixtures/sample.png",
      { force: true }
    );

    cy.get("input[name=price]").type("10");
    cy.get("input[name=stock_quantity]").type("10");
    cy.get("input[name=points_earned]").type("10");

    // Handle category dropdown (shadcn Select)
    cy.get('[data-testid="category-select"]').click();
    cy.get("body").find('[role="option"]').contains("Groceries").click();

    // Handle brand dropdown (shadcn Select)
    cy.get('[data-testid="brand-select"]').click();
    cy.get("body").find('[role="option"]').contains("Dove").click();



    // Submit the form
    cy.get("button[type=submit]").click();

    // Wait for success and redirect
    cy.wait(1000);
    cy.url().should("include", "/dashboard/products");
  });

  
});
