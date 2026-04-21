-- CreateEnum
CREATE TYPE "AgentGender" AS ENUM ('MALE', 'FEMALE', 'NON_BINARY');

-- CreateEnum
CREATE TYPE "AgentOutfit" AS ENUM ('DEFAULT', 'CASUAL', 'FORMAL', 'SPORTY', 'FUTURISTIC', 'VINTAGE');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "agent_gender" "AgentGender" NOT NULL DEFAULT 'FEMALE',
ADD COLUMN     "agent_name" TEXT,
ADD COLUMN     "agent_outfit" "AgentOutfit" NOT NULL DEFAULT 'DEFAULT';
