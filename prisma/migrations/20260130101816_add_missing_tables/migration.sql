/*
  Warnings:

  - You are about to drop the column `auditorFirm` on the `Audit` table. All the data in the column will be lost.
  - You are about to drop the column `executionType` on the `Audit` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Audit` table. All the data in the column will be lost.
  - You are about to drop the column `automationStatus` on the `Control` table. All the data in the column will be lost.
  - You are about to drop the column `complianceScore` on the `Control` table. All the data in the column will be lost.
  - You are about to drop the column `controlId` on the `Control` table. All the data in the column will be lost.
  - You are about to drop the column `frameworkIds` on the `Control` table. All the data in the column will be lost.
  - You are about to drop the column `assigneeId` on the `EvidenceTask` table. All the data in the column will be lost.
  - You are about to drop the column `completedAt` on the `EvidenceTask` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `EvidenceTask` table. All the data in the column will be lost.
  - You are about to drop the column `category` on the `Framework` table. All the data in the column will be lost.
  - You are about to drop the column `icon` on the `Framework` table. All the data in the column will be lost.
  - You are about to drop the column `category` on the `Integration` table. All the data in the column will be lost.
  - You are about to drop the column `department` on the `Policy` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Policy` table. All the data in the column will be lost.
  - You are about to drop the column `ownerId` on the `Risk` table. All the data in the column will be lost.
  - You are about to drop the column `riskId` on the `Risk` table. All the data in the column will be lost.
  - You are about to drop the `AutomatedTest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `VaultDocument` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Vendor` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_ControlToPolicy` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_ControlToRisk` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_FrameworkControls` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `frameworkId` to the `Audit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `controlCode` to the `Control` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Evidence` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Policy` table without a default value. This is not possible if the table is not empty.
  - Added the required column `category` to the `Risk` table without a default value. This is not possible if the table is not empty.
  - Added the required column `riskScore` to the `Risk` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Risk` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "AutomatedTest" DROP CONSTRAINT "AutomatedTest_integrationId_fkey";

-- DropForeignKey
ALTER TABLE "AutomatedTest" DROP CONSTRAINT "AutomatedTest_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Risk" DROP CONSTRAINT "Risk_ownerId_fkey";

-- DropForeignKey
ALTER TABLE "VaultDocument" DROP CONSTRAINT "VaultDocument_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Vendor" DROP CONSTRAINT "Vendor_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "_ControlToPolicy" DROP CONSTRAINT "_ControlToPolicy_A_fkey";

-- DropForeignKey
ALTER TABLE "_ControlToPolicy" DROP CONSTRAINT "_ControlToPolicy_B_fkey";

-- DropForeignKey
ALTER TABLE "_ControlToRisk" DROP CONSTRAINT "_ControlToRisk_A_fkey";

-- DropForeignKey
ALTER TABLE "_ControlToRisk" DROP CONSTRAINT "_ControlToRisk_B_fkey";

-- DropForeignKey
ALTER TABLE "_FrameworkControls" DROP CONSTRAINT "_FrameworkControls_A_fkey";

-- DropForeignKey
ALTER TABLE "_FrameworkControls" DROP CONSTRAINT "_FrameworkControls_B_fkey";

-- AlterTable
ALTER TABLE "Audit" DROP COLUMN "auditorFirm",
DROP COLUMN "executionType",
DROP COLUMN "type",
ADD COLUMN     "auditorName" TEXT,
ADD COLUMN     "frameworkId" TEXT NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'PLANNED',
ALTER COLUMN "startDate" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Control" DROP COLUMN "automationStatus",
DROP COLUMN "complianceScore",
DROP COLUMN "controlId",
DROP COLUMN "frameworkIds",
ADD COLUMN     "automationLevel" TEXT NOT NULL DEFAULT 'Manual',
ADD COLUMN     "automationPossible" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "category" TEXT,
ADD COLUMN     "controlCode" TEXT NOT NULL,
ADD COLUMN     "frequency" TEXT;

-- AlterTable
ALTER TABLE "Evidence" ADD COLUMN     "collectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "ownerId" TEXT,
ADD COLUMN     "source" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'MANUAL',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "fileName" DROP NOT NULL,
ALTER COLUMN "fileSize" DROP NOT NULL,
ALTER COLUMN "fileUrl" DROP NOT NULL;

-- AlterTable
ALTER TABLE "EvidenceTask" DROP COLUMN "assigneeId",
DROP COLUMN "completedAt",
DROP COLUMN "type";

-- AlterTable
ALTER TABLE "Framework" DROP COLUMN "category",
DROP COLUMN "icon",
ALTER COLUMN "type" SET DEFAULT 'STANDARD';

-- AlterTable
ALTER TABLE "Integration" DROP COLUMN "category",
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'API';

-- AlterTable
ALTER TABLE "Policy" DROP COLUMN "department",
DROP COLUMN "title",
ADD COLUMN     "description" TEXT,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "owner" TEXT,
ADD COLUMN     "reviewDate" TIMESTAMP(3),
ALTER COLUMN "content" DROP NOT NULL,
ALTER COLUMN "version" SET DEFAULT '1.0';

-- AlterTable
ALTER TABLE "Risk" DROP COLUMN "ownerId",
DROP COLUMN "riskId",
ADD COLUMN     "category" TEXT NOT NULL,
ADD COLUMN     "level" TEXT NOT NULL DEFAULT 'MEDIUM',
ADD COLUMN     "mitigationPlan" TEXT,
ADD COLUMN     "owner" TEXT,
ADD COLUMN     "residualImpact" INTEGER,
ADD COLUMN     "residualLikelihood" INTEGER,
ADD COLUMN     "residualScore" INTEGER,
ADD COLUMN     "riskScore" INTEGER NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL,
ADD COLUMN     "treatmentStatus" TEXT DEFAULT 'OPEN',
ADD COLUMN     "treatmentType" TEXT,
ALTER COLUMN "description" DROP NOT NULL;

-- DropTable
DROP TABLE "AutomatedTest";

-- DropTable
DROP TABLE "VaultDocument";

-- DropTable
DROP TABLE "Vendor";

-- DropTable
DROP TABLE "_ControlToPolicy";

-- DropTable
DROP TABLE "_ControlToRisk";

-- DropTable
DROP TABLE "_FrameworkControls";

-- CreateTable
CREATE TABLE "BusinessUnit" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessUnit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FrameworkControl" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "frameworkId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FrameworkControl_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ControlFrameworkMapping" (
    "id" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "frameworkControlId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ControlFrameworkMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceFile" (
    "id" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "contentType" TEXT,
    "fileHash" TEXT,
    "evidenceId" TEXT NOT NULL,
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EvidenceFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceLog" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "notes" TEXT,
    "evidenceId" TEXT NOT NULL,
    "actorId" TEXT,
    "actorName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EvidenceLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT,
    "owner" TEXT,
    "criticality" TEXT NOT NULL DEFAULT 'MEDIUM',
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssetControlMapping" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssetControlMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolicyControlMapping" (
    "id" TEXT NOT NULL,
    "policyId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PolicyControlMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolicyAttestation" (
    "id" TEXT NOT NULL,
    "policyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "attestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PolicyAttestation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolicyTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "framework" TEXT NOT NULL,
    "templateContent" TEXT NOT NULL,
    "sections" TEXT[],
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "version" TEXT NOT NULL DEFAULT '1.0',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,

    CONSTRAINT "PolicyTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RiskControlMapping" (
    "id" TEXT NOT NULL,
    "riskId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RiskControlMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditEvidence" (
    "id" TEXT NOT NULL,
    "auditId" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "auditorNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AutomationCheck" (
    "id" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "integrationId" TEXT,
    "checkName" TEXT NOT NULL,
    "expectedState" TEXT,
    "currentState" TEXT,
    "result" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "lastCheckedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AutomationCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceScore" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "frameworkId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComplianceScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidencePayload" (
    "id" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EvidencePayload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceControlMap" (
    "id" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EvidenceControlMap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssetAttribute" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssetAttribute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Finding" (
    "id" TEXT NOT NULL,
    "auditId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Finding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Exception" (
    "id" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "assetId" TEXT,
    "organizationId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "approvedBy" TEXT,
    "expiryDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Exception_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ControlStatus" (
    "id" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "score" INTEGER,
    "lastEvaluated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ControlStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "organizationId" TEXT NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "period" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "isConfidential" BOOLEAN NOT NULL DEFAULT false,
    "content" TEXT,
    "fileUrl" TEXT,
    "fileFormat" TEXT,
    "generatedAt" TIMESTAMP(3),
    "approvedBy" TEXT,
    "approvedAt" TIMESTAMP(3),

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FrameworkControl_frameworkId_code_key" ON "FrameworkControl"("frameworkId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "ControlFrameworkMapping_controlId_frameworkControlId_key" ON "ControlFrameworkMapping"("controlId", "frameworkControlId");

-- CreateIndex
CREATE INDEX "PolicyTemplate_framework_idx" ON "PolicyTemplate"("framework");

-- CreateIndex
CREATE INDEX "PolicyTemplate_category_idx" ON "PolicyTemplate"("category");

-- CreateIndex
CREATE UNIQUE INDEX "AuditEvidence_auditId_evidenceId_key" ON "AuditEvidence"("auditId", "evidenceId");

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceControlMap_evidenceId_controlId_key" ON "EvidenceControlMap"("evidenceId", "controlId");

-- CreateIndex
CREATE UNIQUE INDEX "ControlStatus_controlId_assetId_key" ON "ControlStatus"("controlId", "assetId");

-- CreateIndex
CREATE INDEX "Report_organizationId_idx" ON "Report"("organizationId");

-- CreateIndex
CREATE INDEX "Report_type_idx" ON "Report"("type");

-- CreateIndex
CREATE INDEX "Report_createdAt_idx" ON "Report"("createdAt");

-- AddForeignKey
ALTER TABLE "BusinessUnit" ADD CONSTRAINT "BusinessUnit_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FrameworkControl" ADD CONSTRAINT "FrameworkControl_frameworkId_fkey" FOREIGN KEY ("frameworkId") REFERENCES "Framework"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ControlFrameworkMapping" ADD CONSTRAINT "ControlFrameworkMapping_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ControlFrameworkMapping" ADD CONSTRAINT "ControlFrameworkMapping_frameworkControlId_fkey" FOREIGN KEY ("frameworkControlId") REFERENCES "FrameworkControl"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceFile" ADD CONSTRAINT "EvidenceFile_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceFile" ADD CONSTRAINT "EvidenceFile_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceLog" ADD CONSTRAINT "EvidenceLog_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssetControlMapping" ADD CONSTRAINT "AssetControlMapping_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssetControlMapping" ADD CONSTRAINT "AssetControlMapping_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolicyControlMapping" ADD CONSTRAINT "PolicyControlMapping_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolicyControlMapping" ADD CONSTRAINT "PolicyControlMapping_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "Policy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolicyAttestation" ADD CONSTRAINT "PolicyAttestation_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "Policy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolicyAttestation" ADD CONSTRAINT "PolicyAttestation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolicyTemplate" ADD CONSTRAINT "PolicyTemplate_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Risk" ADD CONSTRAINT "Risk_owner_fkey" FOREIGN KEY ("owner") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RiskControlMapping" ADD CONSTRAINT "RiskControlMapping_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RiskControlMapping" ADD CONSTRAINT "RiskControlMapping_riskId_fkey" FOREIGN KEY ("riskId") REFERENCES "Risk"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Audit" ADD CONSTRAINT "Audit_frameworkId_fkey" FOREIGN KEY ("frameworkId") REFERENCES "Framework"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvidence" ADD CONSTRAINT "AuditEvidence_auditId_fkey" FOREIGN KEY ("auditId") REFERENCES "Audit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvidence" ADD CONSTRAINT "AuditEvidence_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AutomationCheck" ADD CONSTRAINT "AutomationCheck_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AutomationCheck" ADD CONSTRAINT "AutomationCheck_integrationId_fkey" FOREIGN KEY ("integrationId") REFERENCES "Integration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceScore" ADD CONSTRAINT "ComplianceScore_frameworkId_fkey" FOREIGN KEY ("frameworkId") REFERENCES "Framework"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceScore" ADD CONSTRAINT "ComplianceScore_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidencePayload" ADD CONSTRAINT "EvidencePayload_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceControlMap" ADD CONSTRAINT "EvidenceControlMap_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceControlMap" ADD CONSTRAINT "EvidenceControlMap_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssetAttribute" ADD CONSTRAINT "AssetAttribute_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Finding" ADD CONSTRAINT "Finding_auditId_fkey" FOREIGN KEY ("auditId") REFERENCES "Audit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Finding" ADD CONSTRAINT "Finding_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Finding" ADD CONSTRAINT "Finding_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exception" ADD CONSTRAINT "Exception_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exception" ADD CONSTRAINT "Exception_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exception" ADD CONSTRAINT "Exception_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ControlStatus" ADD CONSTRAINT "ControlStatus_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ControlStatus" ADD CONSTRAINT "ControlStatus_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
