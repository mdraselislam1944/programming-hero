import { Role } from "@/generated/prisma";

import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";

export default async function StudentProgressPage() {
  const session = await requireRole(Role.STUDENT);

  const submissions = await prisma.submission.findMany({
    where: {
      studentId: session.user.id,
    },
    include: {
      assignment: {
        select: {
          title: true,
          deadline: true,
          difficulty: true,
          instructor: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Progress tracker</h1>
        <p className="text-sm text-muted-foreground">
          Monitor your submission statuses and instructor feedback over time.
        </p>
      </div>

      {submissions.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          You have not submitted any assignments yet.
        </p>
      ) : (
        <div className="grid gap-4">
          {submissions.map((submission) => (
            <article
              key={submission.id}
              className="rounded-xl border bg-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">
                  {submission.assignment.title}
                </h2>
                <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium">
                  {submission.status}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <p>Difficulty: {submission.assignment.difficulty}</p>
                <p>
                  Deadline:{" "}
                  {new Date(submission.assignment.deadline).toLocaleString()}
                </p>
                <p>
                  Instructor:{" "}
                  {submission.assignment.instructor.name ??
                    submission.assignment.instructor.email}
                </p>
              </div>
              <p className="mt-3 text-sm">
                <span className="font-medium">URL:</span>{" "}
                <a
                  href={submission.submissionUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  Open submission
                </a>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {submission.note}
              </p>

              <div className="mt-4 rounded-md border bg-background p-3 text-sm">
                <p className="font-medium">Instructor feedback</p>
                <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                  {submission.feedback ?? "No feedback yet."}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Last updated:{" "}
                  {new Date(submission.updatedAt).toLocaleString()}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
