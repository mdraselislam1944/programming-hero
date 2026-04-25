import { CreateAssignmentForm } from "@/app/instructor/assignments/create-assignment-form";
import { Difficulty, Role } from "@/generated/prisma";
import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";

export default async function InstructorAssignmentsPage() {
  const session = await requireRole(Role.INSTRUCTOR);

  const assignments = await prisma.assignment.findMany({
    where: { instructorId: session.user.id },
    include: {
      _count: {
        select: { submissions: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section className="grid gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Manage assignments</h1>
        <p className="text-sm text-muted-foreground">
          Create assignments and track submission volume by difficulty.
        </p>
      </div>

      <CreateAssignmentForm difficultyOptions={Object.values(Difficulty)} />

      <div className="grid gap-3">
        {assignments.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
            No assignments yet. Create your first one above.
          </p>
        ) : (
          assignments.map((assignment) => (
            <article
              key={assignment.id}
              className="rounded-xl border bg-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold">{assignment.title}</h3>
                <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium">
                  {assignment.difficulty}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {assignment.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <p>
                  Deadline: {new Date(assignment.deadline).toLocaleString()}
                </p>
                <p>Submissions: {assignment._count.submissions}</p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
