import * as fs from "fs"
import * as path from "path"

import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const sqlPath = path.join(__dirname, "seed-data/places.sql")
  const sql = fs.readFileSync(sqlPath, "utf-8")

  console.log("Seeding places data...")

  // Split by semicolon and execute each statement
  const statements = sql
    .split(";")
    .map((s) => {
      // Remove leading comment lines but keep the SQL
      const lines = s.split("\n")
      const sqlLines = lines.filter((line) => !line.trim().startsWith("--"))
      return sqlLines.join("\n").trim()
    })
    .filter((s) => s.length > 0)

  console.log(`Found ${statements.length} statements to execute`)

  // Debug: show first few statements
  for (let i = 0; i < Math.min(5, statements.length); i++) {
    console.log(`Statement ${i}: ${statements[i].substring(0, 60)}...`)
  }

  let count = 0
  for (const statement of statements) {
    try {
      await prisma.$executeRawUnsafe(statement)
      count++
      if (count % 10 === 0) {
        process.stdout.write(".")
      }
    } catch (error) {
      console.error(`\n\nFailed at statement ${count + 1}:`)
      console.error(`Statement preview: ${statement.substring(0, 300)}...`)
      throw error
    }
  }

  console.log(`\nSeeding complete! Executed ${count} statements.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
