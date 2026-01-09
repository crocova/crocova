-- Add response_token column for accept/decline links
ALTER TABLE "interview_participants" ADD COLUMN "response_token" TEXT;

-- Create unique index on response_token
CREATE UNIQUE INDEX "interview_participants_response_token_key" ON "interview_participants"("response_token");
