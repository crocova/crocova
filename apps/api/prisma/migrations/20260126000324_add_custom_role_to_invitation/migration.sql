-- AlterTable
ALTER TABLE "organization_invitations" ADD COLUMN     "custom_role_id" TEXT;

-- CreateIndex
CREATE INDEX "organization_invitations_custom_role_id_idx" ON "organization_invitations"("custom_role_id");

-- AddForeignKey
ALTER TABLE "organization_invitations" ADD CONSTRAINT "organization_invitations_custom_role_id_fkey" FOREIGN KEY ("custom_role_id") REFERENCES "custom_roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
