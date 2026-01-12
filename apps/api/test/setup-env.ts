import * as path from "path"

import * as dotenv from "dotenv"

// Load test environment variables BEFORE any other imports
// This ensures ConfigService gets the correct values
dotenv.config({ path: path.resolve(__dirname, "../.env.test"), quiet: true })
