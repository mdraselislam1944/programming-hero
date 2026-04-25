"use server";

import { revalidatePath } from "next/cache";
import type { Difficulty } from "@/generated/prisma";
import { Role, SubmissionStatus } from "@/generated/prisma";

import {
  generateAssignmentDescriptionDraft,
  generatePreliminaryFeedback,
} from "@/lib/ai";
import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import {
  assignmentDescriptionAssistSchema,
  assignmentSchema,
  reviewSchema,
} from "@/lib/validation";

export async function createAssignmentAction(formData: FormData) {
  const session = await requireRole(Role.INSTRUCTOR);

  const parsed = assignmentSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    deadline: formData.get("deadline"),
    difficulty: formData.get("difficulty") as Difficulty,
  });

  if (!parsed.success) {
    return;
  }

  await prisma.assignment.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      deadline: parsed.data.deadline,
      difficulty: parsed.data.difficulty,
      instructorId: session.user.id,
    },
  });

  revalidatePath("/instructor");
  revalidatePath("/instructor/assignments");
}

export async function updateSubmissionReviewAction(formData: FormData) {
  const session = await requireRole(Role.INSTRUCTOR);

  const parsed = reviewSchema.safeParse({
    submissionId: formData.get("submissionId"),
    status: formData.get("status") as SubmissionStatus,
    feedback: formData.get("feedback"),
    score: formData.get("score"),
  });

  if (!parsed.success) {
    return;
  }

  const ownedSubmission = await prisma.submission.findFirst({
    where: {
      id: parsed.data.submissionId,
      assignment: {
        instructorId: session.user.id,
      },
    },
    select: { id: true },
  });

  if (!ownedSubmission) {
    return;
  }

  await prisma.submission.update({
    where: { id: ownedSubmission.id },
    data: {
      status: parsed.data.status,
      feedback: parsed.data.feedback || null,
      score: parsed.data.score,
    },
  });

  revalidatePath("/instructor/submissions");
  revalidatePath("/student/progress");
}

export async function generateAiFeedbackAction(formData: FormData) {
  const session = await requireRole(Role.INSTRUCTOR);
  const submissionId = String(formData.get("submissionId") ?? "");
  if (!submissionId) {
    return;
  }

  const submission = await prisma.submission.findFirst({
    where: {
      id: submissionId,
      assignment: {
        instructorId: session.user.id,
      },
    },
    include: {
      assignment: true,
    },
  });

  if (!submission) {
    return;
  }

  const generated = await generatePreliminaryFeedback({
    assignmentTitle: submission.assignment.title,
    assignmentDescription: submission.assignment.description,
    studentNote: submission.note,
  });

  const aiDraft = generated.text;

  await Promise.all([
    prisma.submission.update({
      where: { id: submission.id },
      data: {
        feedback: aiDraft,
        status: submission.status ?? SubmissionStatus.PENDING,
      },
    }),
    prisma.aIActivity.create({
      data: {
        userId: session.user.id,
        type: "PRELIMINARY_FEEDBACK",
        input: submission.note,
        output: aiDraft,
      },
    }),
  ]);

  revalidatePath("/instructor/submissions");
  revalidatePath("/student/progress");
}

export async function improveAssignmentDescriptionAction(formData: FormData) {
  const session = await requireRole(Role.INSTRUCTOR);

  const parsed = assignmentDescriptionAssistSchema.safeParse({
    title: formData.get("title"),
    difficulty: formData.get("difficulty"),
    existingDescription: formData.get("existingDescription") ?? undefined,
  });

  if (!parsed.success) {
    return {
      error: "Provide a valid title and difficulty before using AI.",
    };
  }

  const generated = await generateAssignmentDescriptionDraft({
    title: parsed.data.title,
    difficulty: parsed.data.difficulty,
    existingDescription: parsed.data.existingDescription,
  });

  await prisma.aIActivity.create({
    data: {
      userId: session.user.id,
      type: "ASSIGNMENT_DESCRIPTION_DRAFT",
      input: JSON.stringify({
        title: parsed.data.title,
        difficulty: parsed.data.difficulty,
        existingDescription: parsed.data.existingDescription ?? "",
      }),
      output: generated.text,
    },
  });

  return {
    description: generated.text,
    source: generated.source,
  };
}
