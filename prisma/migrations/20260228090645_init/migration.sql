-- CreateEnum
CREATE TYPE "CampaignStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'RUNNING', 'PAUSED', 'FINISHED', 'CANCELED');

-- CreateEnum
CREATE TYPE "FlowStatus" AS ENUM ('DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "FlowExecutionStatus" AS ENUM ('ACTIVE', 'PAUSED', 'COMPLETED', 'FAILED', 'CANCELED');

-- CreateEnum
CREATE TYPE "StepExecutionStatus" AS ENUM ('PENDING', 'PROCESSING', 'SENT', 'FAILED', 'SKIPPED', 'CANCELED');

-- CreateEnum
CREATE TYPE "QueueItemStatus" AS ENUM ('PENDING', 'PROCESSING', 'SENT', 'FAILED', 'CANCELED');

-- CreateEnum
CREATE TYPE "QueueItemType" AS ENUM ('CAMPAIGN_MESSAGE', 'FLOW_STEP_MESSAGE');

-- CreateEnum
CREATE TYPE "ProviderType" AS ENUM ('MOCK', 'WPPCONNECT');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('DISCONNECTED', 'CONNECTING', 'CONNECTED', 'ERROR');

-- CreateTable
CREATE TABLE "contacts" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "phone" VARCHAR(30) NOT NULL,
    "normalizedPhone" VARCHAR(30) NOT NULL,
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_lists" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contact_lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "list_contacts" (
    "id" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "list_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "message" TEXT NOT NULL,
    "delayMinSeconds" INTEGER NOT NULL,
    "delayMaxSeconds" INTEGER NOT NULL,
    "status" "CampaignStatus" NOT NULL DEFAULT 'DRAFT',
    "listId" TEXT NOT NULL,
    "provider" "ProviderType" NOT NULL DEFAULT 'MOCK',
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flows" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "status" "FlowStatus" NOT NULL DEFAULT 'DRAFT',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flow_steps" (
    "id" TEXT NOT NULL,
    "flowId" TEXT NOT NULL,
    "stepOrder" INTEGER NOT NULL,
    "message" TEXT NOT NULL,
    "delaySecondsFromPrevious" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flow_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flow_executions" (
    "id" TEXT NOT NULL,
    "flowId" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "status" "FlowExecutionStatus" NOT NULL DEFAULT 'ACTIVE',
    "currentStepOrder" INTEGER,
    "nextExecutionAt" TIMESTAMP(3),
    "lastError" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flow_executions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flow_execution_steps" (
    "id" TEXT NOT NULL,
    "flowExecutionId" TEXT NOT NULL,
    "flowStepId" TEXT NOT NULL,
    "status" "StepExecutionStatus" NOT NULL DEFAULT 'PENDING',
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "sentAt" TIMESTAMP(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flow_execution_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "send_queue" (
    "id" TEXT NOT NULL,
    "type" "QueueItemType" NOT NULL,
    "status" "QueueItemStatus" NOT NULL DEFAULT 'PENDING',
    "contactId" TEXT NOT NULL,
    "campaignId" TEXT,
    "flowId" TEXT,
    "flowExecutionId" TEXT,
    "flowExecutionStepId" TEXT,
    "provider" "ProviderType" NOT NULL DEFAULT 'MOCK',
    "message" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "processingStartedAt" TIMESTAMP(3),
    "processedAt" TIMESTAMP(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 3,
    "providerMessageId" VARCHAR(191),
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "send_queue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "send_logs" (
    "id" TEXT NOT NULL,
    "sendQueueId" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "provider" "ProviderType" NOT NULL,
    "status" "QueueItemStatus" NOT NULL,
    "phone" VARCHAR(30) NOT NULL,
    "message" TEXT NOT NULL,
    "providerMessageId" VARCHAR(191),
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "send_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "whatsapp_sessions" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "provider" "ProviderType" NOT NULL DEFAULT 'WPPCONNECT',
    "status" "SessionStatus" NOT NULL DEFAULT 'DISCONNECTED',
    "sessionKey" VARCHAR(191),
    "qrCode" TEXT,
    "lastError" TEXT,
    "lastSeenAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "whatsapp_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_contacts_name" ON "contacts"("name");

-- CreateIndex
CREATE INDEX "idx_contacts_is_active" ON "contacts"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "uq_contacts_normalized_phone" ON "contacts"("normalizedPhone");

-- CreateIndex
CREATE INDEX "idx_contact_lists_name" ON "contact_lists"("name");

-- CreateIndex
CREATE INDEX "idx_contact_lists_is_active" ON "contact_lists"("isActive");

-- CreateIndex
CREATE INDEX "idx_list_contacts_contact_id" ON "list_contacts"("contactId");

-- CreateIndex
CREATE INDEX "idx_list_contacts_list_id" ON "list_contacts"("listId");

-- CreateIndex
CREATE UNIQUE INDEX "uq_list_contacts_list_contact" ON "list_contacts"("listId", "contactId");

-- CreateIndex
CREATE INDEX "idx_campaigns_status" ON "campaigns"("status");

-- CreateIndex
CREATE INDEX "idx_campaigns_list_id" ON "campaigns"("listId");

-- CreateIndex
CREATE INDEX "idx_campaigns_provider" ON "campaigns"("provider");

-- CreateIndex
CREATE INDEX "idx_flows_status" ON "flows"("status");

-- CreateIndex
CREATE INDEX "idx_flows_is_active" ON "flows"("isActive");

-- CreateIndex
CREATE INDEX "idx_flow_steps_flow_id" ON "flow_steps"("flowId");

-- CreateIndex
CREATE INDEX "idx_flow_steps_is_active" ON "flow_steps"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "uq_flow_steps_flow_order" ON "flow_steps"("flowId", "stepOrder");

-- CreateIndex
CREATE INDEX "idx_flow_executions_flow_id" ON "flow_executions"("flowId");

-- CreateIndex
CREATE INDEX "idx_flow_executions_contact_id" ON "flow_executions"("contactId");

-- CreateIndex
CREATE INDEX "idx_flow_executions_status" ON "flow_executions"("status");

-- CreateIndex
CREATE INDEX "idx_flow_executions_next_execution_at" ON "flow_executions"("nextExecutionAt");

-- CreateIndex
CREATE INDEX "idx_flow_executions_flow_contact" ON "flow_executions"("flowId", "contactId");

-- CreateIndex
CREATE INDEX "idx_flow_execution_steps_execution_id" ON "flow_execution_steps"("flowExecutionId");

-- CreateIndex
CREATE INDEX "idx_flow_execution_steps_flow_step_id" ON "flow_execution_steps"("flowStepId");

-- CreateIndex
CREATE INDEX "idx_flow_execution_steps_status" ON "flow_execution_steps"("status");

-- CreateIndex
CREATE INDEX "idx_flow_execution_steps_scheduled_at" ON "flow_execution_steps"("scheduledAt");

-- CreateIndex
CREATE INDEX "idx_send_queue_status_scheduled_at" ON "send_queue"("status", "scheduledAt");

-- CreateIndex
CREATE INDEX "idx_send_queue_type" ON "send_queue"("type");

-- CreateIndex
CREATE INDEX "idx_send_queue_contact_id" ON "send_queue"("contactId");

-- CreateIndex
CREATE INDEX "idx_send_queue_campaign_id" ON "send_queue"("campaignId");

-- CreateIndex
CREATE INDEX "idx_send_queue_flow_id" ON "send_queue"("flowId");

-- CreateIndex
CREATE INDEX "idx_send_queue_flow_execution_id" ON "send_queue"("flowExecutionId");

-- CreateIndex
CREATE INDEX "idx_send_queue_flow_execution_step_id" ON "send_queue"("flowExecutionStepId");

-- CreateIndex
CREATE INDEX "idx_send_queue_provider" ON "send_queue"("provider");

-- CreateIndex
CREATE INDEX "idx_send_logs_send_queue_id" ON "send_logs"("sendQueueId");

-- CreateIndex
CREATE INDEX "idx_send_logs_contact_id" ON "send_logs"("contactId");

-- CreateIndex
CREATE INDEX "idx_send_logs_status" ON "send_logs"("status");

-- CreateIndex
CREATE INDEX "idx_send_logs_provider" ON "send_logs"("provider");

-- CreateIndex
CREATE INDEX "idx_whatsapp_sessions_status" ON "whatsapp_sessions"("status");

-- CreateIndex
CREATE UNIQUE INDEX "uq_whatsapp_sessions_name" ON "whatsapp_sessions"("name");

-- AddForeignKey
ALTER TABLE "list_contacts" ADD CONSTRAINT "list_contacts_listId_fkey" FOREIGN KEY ("listId") REFERENCES "contact_lists"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "list_contacts" ADD CONSTRAINT "list_contacts_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "contacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_listId_fkey" FOREIGN KEY ("listId") REFERENCES "contact_lists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flow_steps" ADD CONSTRAINT "flow_steps_flowId_fkey" FOREIGN KEY ("flowId") REFERENCES "flows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flow_executions" ADD CONSTRAINT "flow_executions_flowId_fkey" FOREIGN KEY ("flowId") REFERENCES "flows"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flow_executions" ADD CONSTRAINT "flow_executions_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "contacts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flow_execution_steps" ADD CONSTRAINT "flow_execution_steps_flowExecutionId_fkey" FOREIGN KEY ("flowExecutionId") REFERENCES "flow_executions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flow_execution_steps" ADD CONSTRAINT "flow_execution_steps_flowStepId_fkey" FOREIGN KEY ("flowStepId") REFERENCES "flow_steps"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "send_queue" ADD CONSTRAINT "send_queue_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "contacts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "send_queue" ADD CONSTRAINT "send_queue_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "send_queue" ADD CONSTRAINT "send_queue_flowId_fkey" FOREIGN KEY ("flowId") REFERENCES "flows"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "send_queue" ADD CONSTRAINT "send_queue_flowExecutionId_fkey" FOREIGN KEY ("flowExecutionId") REFERENCES "flow_executions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "send_queue" ADD CONSTRAINT "send_queue_flowExecutionStepId_fkey" FOREIGN KEY ("flowExecutionStepId") REFERENCES "flow_execution_steps"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "send_logs" ADD CONSTRAINT "send_logs_sendQueueId_fkey" FOREIGN KEY ("sendQueueId") REFERENCES "send_queue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "send_logs" ADD CONSTRAINT "send_logs_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "contacts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
