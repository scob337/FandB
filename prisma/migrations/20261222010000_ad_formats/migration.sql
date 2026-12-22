-- Add reusable advertisement formats and bilingual popup/card content.

CREATE TYPE "AdFormat" AS ENUM ('BANNER', 'CARD', 'SIDEBAR', 'INLINE', 'POPUP');

ALTER TYPE "AdPlacementType" ADD VALUE IF NOT EXISTS 'HOMEPAGE_POPUP';
ALTER TYPE "AdPlacementType" ADD VALUE IF NOT EXISTS 'GLOBAL_POPUP';

ALTER TABLE "advertisements"
  ADD COLUMN "titleAr" TEXT,
  ADD COLUMN "titleEn" TEXT,
  ADD COLUMN "descriptionAr" TEXT,
  ADD COLUMN "descriptionEn" TEXT,
  ADD COLUMN "buttonTextAr" TEXT,
  ADD COLUMN "buttonTextEn" TEXT,
  ADD COLUMN "format" "AdFormat" NOT NULL DEFAULT 'BANNER';
