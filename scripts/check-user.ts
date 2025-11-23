import { prisma } from "../lib/prisma"

async function checkUser() {
  const user = await prisma.user.findUnique({
    where: { email: "francisco@crocova.com" },
    include: { accounts: true },
  })

  if (user) {
    console.log("User found:")
    console.log(`  ID: ${user.id}`)
    console.log(`  Email: ${user.email}`)
    console.log(`  Role: ${user.role}`)
    console.log(`  Status: ${user.status}`)
    console.log(`  Accounts: ${user.accounts.length}`)

    if (user.accounts.length === 0) {
      console.log("\n⚠️  WARNING: User has NO linked accounts!")
      console.log("This will cause OAuthAccountNotLinked error.")
      console.log("\nTo fix, delete this user:")
      console.log(`  npx tsx scripts/delete-user.ts francisco@crocova.com`)
    }
  } else {
    console.log("✅ No user found for francisco@crocova.com")
    console.log("OAuth signup will work correctly.")
  }

  await prisma.$disconnect()
}

checkUser().catch(console.error)
