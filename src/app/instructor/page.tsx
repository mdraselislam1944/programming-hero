import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Role } from "@/generated/prisma";
import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";

export default async function InstructorHomePage() {
  const session = await requireRole(Role.INSTRUCTOR);

  const [assignmentCount, submissionCount, acceptedCount] = await Promise.all([
    prisma.assignment.count({ where: { instructorId: session.user.id } }),
    prisma.submission.count({
      where: {
        assignment: {
          instructorId: session.user.id,
        },
      },
    }),
    prisma.submission.count({
      where: {
        status: "ACCEPTED",
        assignment: {
          instructorId: session.user.id,
        },
      },
    }),
  ]);

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-3xl font-semibold">Instructor dashboard</h1>
        <p className="text-muted-foreground">
          Monitor submissions, review student work, and improve learning
          outcomes.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Assignments</p>
          <p className="text-3xl font-semibold">{assignmentCount}</p>
        </article>
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total submissions</p>
          <p className="text-3xl font-semibold">{submissionCount}</p>
        </article>
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Accepted</p>
          <p className="text-3xl font-semibold">{acceptedCount}</p>
        </article>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/instructor/assignments">Manage assignments</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/instructor/submissions">Review submissions</Link>
        </Button>
      </div>
    </section>
  );
}
