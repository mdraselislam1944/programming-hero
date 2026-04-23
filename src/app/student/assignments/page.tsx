import { submitAssignmentAction } from "@/app/student/actions";
import { Role } from "@/generated/prisma";
import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";

export default async function StudentAssignmentsPage() {
  const session = await requireRole(Role.STUDENT);

  const assignments = await prisma.assignment.findMany({
    include: {
      instructor: {
        select: {
          name: true,
          email: true,
        },
      },
      submissions: {
        where: {
          studentId: session.user.id,
        },
        select: {
          id: true,
          note: true,
          submissionUrl: true,
          status: true,
          feedback: true,
          updatedAt: true,
        },
      },
    },
    orderBy: {
      deadline: "asc",
    },
  });

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Available assignments</h1>
        <p className="text-sm text-muted-foreground">
          Submit your work with a URL and a reflective note. You can resubmit
          anytime.
        </p>
      </div>

      <div className="grid gap-4">
        {assignments.map((assignment) => {
          const submission = assignment.submissions[0];

          return (
            <article
              key={assignment.id}
              className="rounded-xl border bg-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{assignment.title}</h2>
                <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium">
                  {assignment.difficulty}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {assignment.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <p>
                  Deadline: {new Date(assignment.deadline).toLocaleString()}
                </p>
                <p>
                  Instructor:{" "}
                  {assignment.instructor.name ?? assignment.instructor.email}
                </p>
                {submission ? (
                  <p>Status: {submission.status}</p>
                ) : (
                  <p>Status: Not submitted</p>
                )}
              </div>

              <form action={submitAssignmentAction} className="mt-4 grid gap-3">
                <input
                  type="hidden"
                  name="assignmentId"
                  value={assignment.id}
                />
                <div className="grid gap-1.5">
                  <label
                    className="text-sm font-medium"
                    htmlFor={`url-${assignment.id}`}
                  >
                    Submission URL
                  </label>
                  <input
                    id={`url-${assignment.id}`}
                    name="submissionUrl"
                    type="url"
                    required
                    defaultValue={submission?.submissionUrl ?? ""}
                    className="h-9 rounded-md border bg-background px-3 text-sm"
                    placeholder="https://github.com/user/project"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label
                    className="text-sm font-medium"
                    htmlFor={`note-${assignment.id}`}
                  >
                    Submission note
                  </label>
                  <textarea
                    id={`note-${assignment.id}`}
                    name="note"
                    rows={4}
                    required
                    defaultValue={submission?.note ?? ""}
                    className="rounded-md border bg-background px-3 py-2 text-sm"
                    placeholder="Explain your approach, tradeoffs, and what you want feedback on"
                  />
                </div>
                <button
                  className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
                  type="submit"
                >
                  {submission ? "Update submission" : "Submit assignment"}
                </button>
              </form>

              {submission?.feedback ? (
                <div className="mt-4 rounded-md border bg-background p-3 text-sm">
                  <p className="font-medium">Latest feedback</p>
                  <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                    {submission.feedback}
                  </p>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
