import { createAssignmentAction } from "@/app/instructor/actions";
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

      <form
        action={createAssignmentAction}
        className="grid gap-4 rounded-xl border bg-card p-5"
      >
        <h2 className="text-lg font-semibold">Create assignment</h2>
        <div className="grid gap-1.5">
          <label htmlFor="title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            className="h-9 rounded-md border bg-background px-3 text-sm"
            placeholder="Build a task manager API"
          />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            className="rounded-md border bg-background px-3 py-2 text-sm"
            placeholder="Explain requirements, expected output, and rubric"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label htmlFor="deadline" className="text-sm font-medium">
              Deadline
            </label>
            <input
              id="deadline"
              name="deadline"
              type="datetime-local"
              required
              className="h-9 rounded-md border bg-background px-3 text-sm"
            />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="difficulty" className="text-sm font-medium">
              Difficulty
            </label>
            <select
              id="difficulty"
              name="difficulty"
              required
              defaultValue={Difficulty.BEGINNER}
              className="h-9 rounded-md border bg-background px-3 text-sm"
            >
              {Object.values(Difficulty).map((difficulty) => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Create assignment
        </button>
      </form>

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
