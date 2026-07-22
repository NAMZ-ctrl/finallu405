-- CreateTable
CREATE TABLE "AdminChangeOtp" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "otpHash" TEXT NOT NULL,
    "pendingEmail" TEXT,
    "pendingPassword" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminChangeOtp_pkey" PRIMARY KEY ("id")
);
