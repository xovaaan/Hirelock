"use server";

import { db } from "@/db";
import {
  companies,
  companyMembers,
  jobs,
  candidates,
  candidateNotes,
  candidateActivities,
  files,
  user,
} from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, and, desc } from "drizzle-orm";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

// Helper to get the current user session
async function getSession() {
  return await auth.api.getSession({
    headers: await headers(),
  });
}

// Check if user is associated with any company
export async function getCompanyForUser() {
  const session = await getSession();
  if (!session?.user) return null;

  const membership = await db.query.companyMembers.findFirst({
    where: eq(companyMembers.userId, session.user.id),
    with: {
      company: true,
    },
  });

  return membership?.company || null;
}

// Check if a slug is available
export async function isSlugAvailable(slug: string) {
  const existing = await db.query.companies.findFirst({
    where: eq(companies.slug, slug.toLowerCase().trim()),
  });
  return !existing;
}

// Complete onboarding: Create company and link user as owner
export async function createCompanyOnboarding(formData: {
  name: string;
  slug: string;
  logoFileId?: string;
  industry?: string;
  teamSize?: string;
  primaryColor?: string;
}) {
  const session = await getSession();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const slugClean = formData.slug.toLowerCase().trim();
  const available = await isSlugAvailable(slugClean);
  if (!available) {
    throw new Error("Slug is already taken");
  }

  // 1. Create company
  const [newCompany] = await db
    .insert(companies)
    .values({
      name: formData.name,
      slug: slugClean,
      logoFileId: formData.logoFileId || null,
      industry: formData.industry || null,
      teamSize: formData.teamSize || null,
      primaryColor: formData.primaryColor || "#3b82f6",
    })
    .returning();

  // 2. Link user as owner
  await db.insert(companyMembers).values({
    companyId: newCompany.id,
    userId: session.user.id,
    role: "owner",
  });

  revalidatePath("/dashboard");
  return newCompany;
}

// Create a new job listing
export async function createJobPost(
  companyId: string,
  data: {
    title: string;
    description: string;
    department: string;
    location: string;
    type: string;
    status: string;
    applicationFormSchema?: any[];
  }
) {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");

  // Check membership
  const membership = await db.query.companyMembers.findFirst({
    where: and(
      eq(companyMembers.companyId, companyId),
      eq(companyMembers.userId, session.user.id)
    ),
  });

  if (!membership) throw new Error("Access Denied");

  const [newJob] = await db
    .insert(jobs)
    .values({
      companyId,
      title: data.title,
      description: data.description,
      department: data.department,
      location: data.location,
      type: data.type,
      status: data.status,
      applicationFormSchema: data.applicationFormSchema
        ? JSON.stringify(data.applicationFormSchema)
        : "[]",
    })
    .returning();

  revalidatePath(`/dashboard/${membership.companyId}/jobs`);
  return newJob;
}

// Update an existing job listing
export async function updateJobPost(
  jobId: string,
  companyId: string,
  data: {
    title: string;
    description: string;
    department: string;
    location: string;
    type: string;
    status: string;
    applicationFormSchema?: any[];
    applicationFormConfig?: any;
    hiringStages?: string[];
    slug?: string | null;
  }
) {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");

  // Check membership
  const membership = await db.query.companyMembers.findFirst({
    where: and(
      eq(companyMembers.companyId, companyId),
      eq(companyMembers.userId, session.user.id)
    ),
  });

  if (!membership) throw new Error("Access Denied");

  const [updatedJob] = await db
    .update(jobs)
    .set({
      title: data.title,
      description: data.description,
      department: data.department,
      location: data.location,
      type: data.type,
      status: data.status,
      applicationFormSchema: data.applicationFormSchema
        ? JSON.stringify(data.applicationFormSchema)
        : "[]",
      ...(data.applicationFormConfig && { applicationFormConfig: JSON.stringify(data.applicationFormConfig) }),
      ...(data.hiringStages && { hiringStages: JSON.stringify(data.hiringStages) }),
      ...(data.slug !== undefined && { slug: data.slug || null }),
      updatedAt: new Date(),
    })
    .where(eq(jobs.id, jobId))
    .returning();

  revalidatePath(`/dashboard/${membership.companyId}/jobs`);
  return updatedJob;
}

// Update candidate stage in ATS pipeline
export async function updateCandidateStage(candidateId: string, stage: string) {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");

  // Fetch candidate to verify job/company link
  const candidateRecord = await db.query.candidates.findFirst({
    where: eq(candidates.id, candidateId),
    with: {
      job: true,
    },
  });

  if (!candidateRecord) throw new Error("Candidate not found");

  const membership = await db.query.companyMembers.findFirst({
    where: and(
      eq(companyMembers.companyId, candidateRecord.job.companyId),
      eq(companyMembers.userId, session.user.id)
    ),
  });

  if (!membership) throw new Error("Access Denied");

  const oldStage = candidateRecord.stage;

  // Update stage
  const [updated] = await db
    .update(candidates)
    .set({ stage })
    .where(eq(candidates.id, candidateId))
    .returning();

  // Log activity
  await db.insert(candidateActivities).values({
    candidateId,
    userId: session.user.id,
    actionText: `Moved from "${oldStage}" to "${stage}"`,
  });

  revalidatePath(`/dashboard/${membership.companyId}/candidates`);
  return updated;
}

// Add note/review to a candidate
export async function addCandidateNote(candidateId: string, noteText: string) {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");

  const candidateRecord = await db.query.candidates.findFirst({
    where: eq(candidates.id, candidateId),
    with: {
      job: true,
    },
  });

  if (!candidateRecord) throw new Error("Candidate not found");

  const membership = await db.query.companyMembers.findFirst({
    where: and(
      eq(companyMembers.companyId, candidateRecord.job.companyId),
      eq(companyMembers.userId, session.user.id)
    ),
  });

  if (!membership) throw new Error("Access Denied");

  // Insert note
  const [note] = await db
    .insert(candidateNotes)
    .values({
      candidateId,
      authorId: session.user.id,
      noteText,
    })
    .returning();

  // Log activity
  await db.insert(candidateActivities).values({
    candidateId,
    userId: session.user.id,
    actionText: `Added a note: "${noteText.substring(0, 50)}${noteText.length > 50 ? "..." : ""}"`,
  });

  revalidatePath(`/dashboard/${membership.companyId}/candidates/${candidateId}`);
  return note;
}

// Save customized company settings
export async function updateCompanySettings(
  companyId: string,
  formData: {
    name: string;
    logoFileId?: string;
    bannerFileId?: string;
    primaryColor?: string;
    fontFamily?: string;
    industry?: string;
    teamSize?: string;
  }
) {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");

  const membership = await db.query.companyMembers.findFirst({
    where: and(
      eq(companyMembers.companyId, companyId),
      eq(companyMembers.userId, session.user.id)
    ),
  });

  if (!membership || (membership.role !== "owner" && membership.role !== "admin")) {
    throw new Error("Only owners and admins can update settings");
  }

  const [updated] = await db
    .update(companies)
    .set({
      name: formData.name,
      logoFileId: formData.logoFileId || null,
      bannerFileId: formData.bannerFileId || null,
      primaryColor: formData.primaryColor || "#3b82f6",
      fontFamily: formData.fontFamily || "sans",
      industry: formData.industry || null,
      teamSize: formData.teamSize || null,
      updatedAt: new Date(),
    })
    .where(eq(companies.id, companyId))
    .returning();

  revalidatePath(`/dashboard/${updated.slug}/settings`);
  revalidatePath(`/careers/${updated.slug}`);
  return updated;
}

// Candidate applying for a job (Public Flow)
export async function applyForJob(
  jobId: string,
  data: {
    name: string;
    email: string;
    phone?: string;
    resumeFileId?: string;
    coverLetter?: string;
    customAnswers?: Record<string, string>;
  }
) {
  // 1. Verify job exists and is active
  const jobRecord = await db.query.jobs.findFirst({
    where: eq(jobs.id, jobId),
    with: {
      company: true,
    },
  });

  if (!jobRecord || jobRecord.status !== "active") {
    throw new Error("Job is no longer accepting applications");
  }

  // 2. Create Candidate
  const [candidate] = await db
    .insert(candidates)
    .values({
      jobId,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      resumeFileId: data.resumeFileId || null,
      coverLetter: data.coverLetter || null,
      customAnswers: data.customAnswers ? JSON.stringify(data.customAnswers) : "{}",
      stage: "Inbox",
    })
    .returning();

  // 3. Log initial activity
  await db.insert(candidateActivities).values({
    candidateId: candidate.id,
    actionText: "Submitted application via career page",
  });

  return candidate;
}
