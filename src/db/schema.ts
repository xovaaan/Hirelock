import { pgTable, text, timestamp, boolean, uuid, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ==========================================
// BETTER AUTH SCHEMAS (Required by better-auth)
// ==========================================

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  expiresAt: timestamp("expires_at"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

// ==========================================
// HIRELOCK DOMAIN SCHEMAS
// ==========================================

// Store images and documents in database as Base64 encoded strings
export const files = pgTable("files", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  mimeType: text("mime_type").notNull(),
  data: text("data").notNull(), // base64 string content
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const companies = pgTable("companies", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(), // career page url, e.g. /careers/[slug]
  logoFileId: uuid("logo_file_id").references(() => files.id, { onDelete: "set null" }),
  bannerFileId: uuid("banner_file_id").references(() => files.id, { onDelete: "set null" }),
  primaryColor: text("primary_color").default("#3b82f6").notNull(), // Tailwinds default blue
  fontFamily: text("font_family").default("sans").notNull(), // sans, serif, mono, etc.
  industry: text("industry"),
  teamSize: text("team_size"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const companyMembers = pgTable("company_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  role: text("role").default("member").notNull(), // "owner", "admin", "member", "reviewer"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const jobs = pgTable("jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(), // Markdown format
  department: text("department").notNull(), // Engineering, Marketing, etc.
  location: text("location").notNull(), // Remote, hybrid, office
  type: text("type").notNull(), // full-time, part-time, remote, contract
  status: text("status").default("active").notNull(), // "draft", "active", "closed"
  slug: text("slug").unique(), // custom public URL slug e.g. /careers/acme/jobs/senior-engineer
  applicationFormSchema: jsonb("application_form_schema").default("[]").notNull(), // JSON array of custom questions
  applicationFormConfig: jsonb("application_form_config").default("{}").notNull(), // Form settings
  hiringStages: jsonb("hiring_stages").default('["Inbox", "Screen", "Interview", "Decide", "Offer", "Hired", "Archived"]').notNull(), // Customizable stages
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const candidates = pgTable("candidates", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  resumeFileId: uuid("resume_file_id").references(() => files.id, { onDelete: "set null" }),
  coverLetter: text("cover_letter"),
  customAnswers: jsonb("custom_answers").default("{}").notNull(), // Answers to custom questions
  stage: text("stage").default("Applied").notNull(), // "Applied", "Screening", "Interview", "Offered", "Rejected"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const candidateNotes = pgTable("candidate_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => candidates.id, { onDelete: "cascade" }),
  authorId: text("author_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  noteText: text("note_text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const candidateActivities = pgTable("candidate_activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => candidates.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  actionText: text("action_text").notNull(), // e.g. "moved to screening", "added note"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ==========================================
// DRIZZLE RELATIONS CONFIG
// ==========================================

export const userRelations = relations(user, ({ many }) => ({
  memberships: many(companyMembers),
  notes: many(candidateNotes),
  activities: many(candidateActivities),
}));

export const companyRelations = relations(companies, ({ one, many }) => ({
  logo: one(files, { fields: [companies.logoFileId], references: [files.id] }),
  banner: one(files, { fields: [companies.bannerFileId], references: [files.id] }),
  members: many(companyMembers),
  jobs: many(jobs),
}));

export const companyMembersRelations = relations(companyMembers, ({ one }) => ({
  company: one(companies, { fields: [companyMembers.companyId], references: [companies.id] }),
  user: one(user, { fields: [companyMembers.userId], references: [user.id] }),
}));

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  company: one(companies, { fields: [jobs.companyId], references: [companies.id] }),
  candidates: many(candidates),
}));

export const candidatesRelations = relations(candidates, ({ one, many }) => ({
  job: one(jobs, { fields: [candidates.jobId], references: [jobs.id] }),
  resume: one(files, { fields: [candidates.resumeFileId], references: [files.id] }),
  notes: many(candidateNotes),
  activities: many(candidateActivities),
}));

export const candidateNotesRelations = relations(candidateNotes, ({ one }) => ({
  candidate: one(candidates, { fields: [candidateNotes.candidateId], references: [candidates.id] }),
  author: one(user, { fields: [candidateNotes.authorId], references: [user.id] }),
}));

export const candidateActivitiesRelations = relations(candidateActivities, ({ one }) => ({
  candidate: one(candidates, { fields: [candidateActivities.candidateId], references: [candidates.id] }),
  user: one(user, { fields: [candidateActivities.userId], references: [user.id] }),
}));
