"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@/generated/prisma";

import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { submissionSchema } from "@/lib/validation";

export async function submitAssignmentAction(formData: FormData) {
  const session = await requireRole(Role.STUDENT);

  const parsed = submissionSchema.safeParse({
    assignmentId: formData.get("assignmentId"),
    submissionUrl: formData.get("submissionUrl"),
    note: formData.get("note"),
  });

  if (!parsed.success) {
    return;
  }

  const existingSubmission = await prisma.submission.findFirst({
    where: {
      assignmentId: parsed.data.assignmentId,
      studentId: session.user.id,
    },
    select: { id: true },
  });

  if (existingSubmission) {
    await prisma.submission.update({
      where: { id: existingSubmission.id },
      data: {
        submissionUrl: parsed.data.submissionUrl,
        note: parsed.data.note,
      },
    });
  } else {
    await prisma.submission.create({
      data: {
        assignmentId: parsed.data.assignmentId,
        studentId: session.user.id,
        submissionUrl: parsed.data.submissionUrl,
        note: parsed.data.note,
      },
    });
  }

  revalidatePath("/student/assignments");
  revalidatePath("/student/progress");
  revalidatePath("/instructor/submissions");
}
