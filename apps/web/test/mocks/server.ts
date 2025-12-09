import { setupServer } from "msw/node"

import { handlers } from "./handlers"

/**
 * MSW server for Node.js (used in Vitest tests)
 *
 * Usage in tests:
 * ```typescript
 * import { server } from '@/test/mocks/server'
 *
 * beforeAll(() => server.listen())
 * afterEach(() => server.resetHandlers())
 * afterAll(() => server.close())
 * ```
 */
export const server = setupServer(...handlers)
