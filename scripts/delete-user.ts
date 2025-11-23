import { prisma } from "../lib/prisma"

async function deleteUser() {
  const email = process.argv[2]

  if (!email) {
    console.error("Usage: npx tsx scripts/delete-user.ts <email>")
    process.exit(1)
  }

  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) {
    console.log(`No user found with email: ${email}`)
    await prisma.$disconnect()
    return
  }

  console.log(`Deleting user: ${email} (${user.id})`)

  await prisma.user.delete({
    where: { id: user.id },
  })

  console.log("✅ User deleted successfully")

  await prisma.$disconnect()
}

deleteUser().catch(console.error)
