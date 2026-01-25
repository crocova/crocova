-- DropIndex
DROP INDEX "role_permissions_role_id_action_resource_deleted_at_key";

-- CreateIndex
CREATE UNIQUE INDEX "role_permissions_role_id_action_resource_key" ON "role_permissions"("role_id", "action", "resource");
