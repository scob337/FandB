CREATE TABLE "user_permissions" (
    "userId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    CONSTRAINT "user_permissions_pkey" PRIMARY KEY ("userId", "permissionId")
);

CREATE TABLE "user_category_access" (
    "userId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    CONSTRAINT "user_category_access_pkey" PRIMARY KEY ("userId", "categoryId")
);

ALTER TABLE "videos"
ADD COLUMN "categoryId" TEXT,
ADD COLUMN "articleId" TEXT,
ADD COLUMN "isFeatured" BOOLEAN NOT NULL DEFAULT false,
ADD CONSTRAINT "videos_category_article_exclusive_check"
  CHECK (NOT ("categoryId" IS NOT NULL AND "articleId" IS NOT NULL));

CREATE INDEX "user_category_access_categoryId_idx" ON "user_category_access"("categoryId");
CREATE INDEX "videos_categoryId_isPublished_isFeatured_idx" ON "videos"("categoryId", "isPublished", "isFeatured");
CREATE INDEX "videos_articleId_isPublished_isFeatured_idx" ON "videos"("articleId", "isPublished", "isFeatured");
CREATE INDEX "videos_isPublished_isFeatured_idx" ON "videos"("isPublished", "isFeatured");

ALTER TABLE "user_permissions"
ADD CONSTRAINT "user_permissions_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_permissions"
ADD CONSTRAINT "user_permissions_permissionId_fkey"
FOREIGN KEY ("permissionId") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_category_access"
ADD CONSTRAINT "user_category_access_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_category_access"
ADD CONSTRAINT "user_category_access_categoryId_fkey"
FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "videos"
ADD CONSTRAINT "videos_categoryId_fkey"
FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "videos"
ADD CONSTRAINT "videos_articleId_fkey"
FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
