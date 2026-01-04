/// <reference types="cypress" />


Cypress.Commands.add("login", () => {
  cy.request({
    method: "POST",
    url: "http://localhost:54321/auth/v1/token?grant_type=password",
    headers: {
      apikey: Cypress.env("SUPABASE_ANON_KEY"),
      "Content-Type": "application/json",
    },
    body: {
      email: "admin@example.com",
      password: "admin@123",
    },
  }).then(({ body }) => {
    window.localStorage.setItem(
      "sb-127-auth-token",
      JSON.stringify(body)
    )
  })
})
