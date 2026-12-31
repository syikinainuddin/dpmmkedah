// Append these definitions into your existing src/db/schema.ts
// and add the member columns inside your existing `members` pgTable definition.
import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  numeric,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

/*
Add inside your existing `members = pgTable("members", { ... })`:
  ssmVerified: boolean("ssm_verified").notNull().default(false),
  ssmVerifiedAt: timestamp("ssm_verified_at", { withTimezone: true }),
  sector: text("sector"),
  city: text("city"),
  state: text("state").default("Kedah"),
  companyDescription: text("company_description"),
  companyLogoUrl: text("company_logo_url"),
  websiteUrl: text("website_url"),
  profileCompletionPct: integer("profile_completion_pct").notNull().default(0),

And inside its table config callback:
  index("idx_members_sector_city").on(table.sector, table.city),
*/

export const bulletinPosts = pgTable(
  "bulletin_posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    authorId: uuid("author_id").notNull(),
    category: text("category").notNull(), // 'PENGUMUMAN' | 'ACARA'
    title: text("title").notNull(),
    body: text("body").notNull(),
    eventDate: timestamp("event_date", { withTimezone: true }),
    eventLocation: text("event_location"),
    isPinned: boolean("is_pinned").notNull().default(false),
    status: text("status").notNull().default("PUBLISHED"), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_bulletin_posts_cat").on(table.category, table.createdAt),
  ],
);

export const bulletinComments = pgTable("bulletin_comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  postId: uuid("post_id")
    .notNull()
    .references(() => bulletinPosts.id, { onDelete: "cascade" }),
  memberId: uuid("member_id").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const marketplaceListings = pgTable(
  "marketplace_listings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    memberId: uuid("member_id"),
    authorUserId: uuid("author_user_id"),
    listingType: text("listing_type").notNull(), // 'TAWARAN' | 'MENCARI'
    title: text("title").notNull(),
    category: text("category").notNull(),
    priceRm: numeric("price_rm", { precision: 12, scale: 2 }),
    location: text("location"),
    description: text("description").notNull(),
    topics: text("topics").notNull().default(""),
    imageUrl: text("image_url"),
    status: text("status").notNull().default("ACTIVE"), // 'ACTIVE' | 'CLOSED' | 'REMOVED'
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_marketplace_type_status").on(
      table.listingType,
      table.status,
      table.createdAt,
    ),
  ],
);

export const marketplaceListingImages = pgTable("marketplace_listing_images", {
  listingId: uuid("listing_id")
    .primaryKey()
    .references(() => marketplaceListings.id, { onDelete: "cascade" }),
  contentType: text("content_type").notNull(),
  imageData: text("image_data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const marketplaceInquiries = pgTable("marketplace_inquiries", {
  id: uuid("id").defaultRandom().primaryKey(),
  listingId: uuid("listing_id")
    .notNull()
    .references(() => marketplaceListings.id, { onDelete: "cascade" }),
  senderMemberId: uuid("sender_member_id").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type BulletinPost = typeof bulletinPosts.$inferSelect;
export type NewBulletinPost = typeof bulletinPosts.$inferInsert;
export type BulletinComment = typeof bulletinComments.$inferSelect;
export type MarketplaceListing = typeof marketplaceListings.$inferSelect;
export type NewMarketplaceListing = typeof marketplaceListings.$inferInsert;
export type MarketplaceInquiry = typeof marketplaceInquiries.$inferSelect;
