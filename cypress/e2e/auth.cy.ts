describe('auth', () => {
  it('passes', () => {
    cy.visit('http://localhost:5173/login')
    cy.get('input[name="email"]').type('admin@example.com')
    cy.get('input[name="password"]').type('admin@123')
    cy.get('button[type="submit"]').click()

    cy.wait(1000)
    cy.url().should('include', '/dashboard')

    cy.get('#user-menu').click()
    cy.get('#user-menu-logout').click()
    cy.wait(1000)
    cy.url().should('include', '/login')
  })
})