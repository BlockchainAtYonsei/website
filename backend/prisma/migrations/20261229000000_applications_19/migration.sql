CREATE TABLE "applications_19" (
    "id" UUID PRIMARY KEY,
    "receipt" TEXT NOT NULL,
    "received_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "consent_version" TEXT NOT NULL,
    "answers" JSONB NOT NULL
);
CREATE UNIQUE INDEX "applications_19_receipt_key" ON "applications_19" ("receipt");
REVOKE ALL PRIVILEGES ON TABLE "applications_19" FROM PUBLIC;
