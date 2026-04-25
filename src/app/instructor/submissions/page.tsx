import {
  GenerateAiFeedbackForm,
  SubmissionReviewForm,
} from "@/app/instructor/submissions/review-forms";
import { Role, SubmissionStatus } from "@/generated/prisma";
import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";

export default async function InstructorSubmissionsPage() {
  const session = await requireRole(Role.INSTRUCTOR);

  const submissions = await prisma.submission.findMany({
    where: {
      assignment: {
        instructorId: session.user.id,
      },
    },
    include: {
      assignment: {
        select: {
          title: true,
          difficulty: true,
        },
      },
      student: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Review submissions</h1>
        <p className="text-sm text-muted-foreground">
          Update statuses, add qualitative feedback, and generate draft
          comments.
        </p>
      </div>

      {submissions.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          No submissions yet.
        </p>
      ) : (
        submissions.map((submission) => (
          <article
            key={submission.id}
            className="rounded-xl border bg-card p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">
                {submission.assignment.title}
              </h2>
              <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium">
                {submission.assignment.difficulty}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Student: {submission.student.name ?? submission.student.email}
            </p>
            <p className="mt-3 text-sm">
              <span className="font-medium">Submission URL:</span>{" "}
              <a
                className="underline"
                href={submission.submissionUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open work
              </a>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Student note: {submission.note}
            </p>

            <SubmissionReviewForm
              submissionId={submission.id}
              statusOptions={Object.values(SubmissionStatus)}
              defaultStatus={submission.status}
              defaultScore={submission.score}
              defaultFeedback={submission.feedback}
            />

            <GenerateAiFeedbackForm submissionId={submission.id} />
          </article>
        ))
      )}
    </section>
  );
}
