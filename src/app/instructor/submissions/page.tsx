import {
  generateAiFeedbackAction,
  updateSubmissionReviewAction,
} from "@/app/instructor/actions";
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
          Update statuses, add qualitative feedback, and generate AI draft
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

            <form
              action={updateSubmissionReviewAction}
              className="mt-4 grid gap-3"
            >
              <input type="hidden" name="submissionId" value={submission.id} />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label
                    className="text-sm font-medium"
                    htmlFor={`status-${submission.id}`}
                  >
                    Status
                  </label>
                  <select
                    id={`status-${submission.id}`}
                    name="status"
                    defaultValue={submission.status}
                    className="h-9 rounded-md border bg-background px-3 text-sm"
                  >
                    {Object.values(SubmissionStatus).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-1.5">
                  <label
                    className="text-sm font-medium"
                    htmlFor={`score-${submission.id}`}
                  >
                    Score (0-100)
                  </label>
                  <input
                    id={`score-${submission.id}`}
                    name="score"
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    defaultValue={submission.score ?? ""}
                    className="h-9 rounded-md border bg-background px-3 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-1.5">
                <label
                  className="text-sm font-medium"
                  htmlFor={`feedback-${submission.id}`}
                >
                  Feedback
                </label>
                <textarea
                  id={`feedback-${submission.id}`}
                  name="feedback"
                  defaultValue={submission.feedback ?? ""}
                  rows={4}
                  className="rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
                  type="submit"
                >
                  Save review
                </button>
              </div>
            </form>

            <form action={generateAiFeedbackAction} className="mt-3">
              <input type="hidden" name="submissionId" value={submission.id} />
              <button
                type="submit"
                className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium"
              >
                Generate AI draft feedback
              </button>
            </form>
          </article>
        ))
      )}
    </section>
  );
}
