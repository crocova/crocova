-- CreateIndex
CREATE UNIQUE INDEX "job_posting_versions_job_posting_id_version_number_key" ON "job_posting_versions"("job_posting_id", "version_number");
