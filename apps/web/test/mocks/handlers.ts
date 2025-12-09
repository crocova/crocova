import { http, HttpResponse } from "msw"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

/**
 * Default MSW handlers for API mocking
 * Add more handlers as needed for different test scenarios
 */
export const handlers = [
  // Auth endpoints
  http.get(`${API_URL}/auth/profile`, () => {
    return HttpResponse.json({
      id: "test-user-id",
      email: "test@example.com",
      name: "Test User",
      avatar: null,
    })
  }),

  http.post(`${API_URL}/auth/logout`, () => {
    return new HttpResponse(null, { status: 200 })
  }),

  http.post(`${API_URL}/auth/refresh`, () => {
    return HttpResponse.json({
      accessToken: "new-access-token",
      refreshToken: "new-refresh-token",
    })
  }),

  // Organizations endpoints
  http.get(`${API_URL}/organizations`, () => {
    return HttpResponse.json([
      {
        id: "org-1",
        name: "Test Organization",
        slug: "test-org",
        role: "OWNER",
        logoUrl: null,
      },
      {
        id: "org-2",
        name: "Another Org",
        slug: "another-org",
        role: "MEMBER",
        logoUrl: null,
      },
    ])
  }),

  http.get(`${API_URL}/organizations/:id`, ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      name: "Test Organization",
      slug: "test-org",
      logoUrl: null,
    })
  }),

  // Job Postings endpoints
  http.get(`${API_URL}/organizations/:orgId/job-postings`, () => {
    return HttpResponse.json([
      {
        id: "job-1",
        title: "Software Engineer",
        status: "PUBLISHED",
        department: { id: "dept-1", name: "Engineering" },
        locations: [{ id: "loc-1", city: "New York", country: "USA" }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ])
  }),

  // Departments endpoints
  http.get(`${API_URL}/organizations/:orgId/departments`, () => {
    return HttpResponse.json([
      { id: "dept-1", name: "Engineering" },
      { id: "dept-2", name: "Design" },
      { id: "dept-3", name: "Marketing" },
    ])
  }),

  // Location endpoints
  http.get(`${API_URL}/countries`, () => {
    return HttpResponse.json([
      { id: "us", name: "United States" },
      { id: "uk", name: "United Kingdom" },
      { id: "ca", name: "Canada" },
    ])
  }),

  http.get(`${API_URL}/cities`, ({ request }) => {
    const url = new URL(request.url)
    const query = url.searchParams.get("query") || ""

    return HttpResponse.json(
      [
        { id: "nyc", name: "New York", countryId: "us" },
        { id: "la", name: "Los Angeles", countryId: "us" },
        { id: "sf", name: "San Francisco", countryId: "us" },
      ].filter((city) => city.name.toLowerCase().includes(query.toLowerCase()))
    )
  }),
]

/**
 * Error handlers for testing error scenarios
 */
export const errorHandlers = {
  unauthorized: http.get(`${API_URL}/auth/profile`, () => {
    return new HttpResponse(null, { status: 401 })
  }),

  serverError: http.get(`${API_URL}/auth/profile`, () => {
    return new HttpResponse(null, { status: 500 })
  }),

  networkError: http.get(`${API_URL}/auth/profile`, () => {
    return HttpResponse.error()
  }),
}
