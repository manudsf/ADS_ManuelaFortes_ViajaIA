-- AlterTable
ALTER TABLE "participacao_despesa" ADD COLUMN     "quitado" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "quitado_em" TIMESTAMP(3);
