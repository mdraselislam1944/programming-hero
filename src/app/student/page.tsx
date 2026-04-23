import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Role } from "@/generated/prisma";
import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";

export default async function StudentHomePage() {
  const session = await requireRole(Role.STUDENT);

  const [totalAssignments, submittedCount, acceptedCount] = await Promise.all([
    prisma.assignment.count(),
    prisma.submission.count({ where: { studentId: session.user.id } }),
    prisma.submission.count({
      where: {
        studentId: session.user.id,
        status: "ACCEPTED",
      },
    }),
  ]);

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-3xl font-semibold">Student workspace</h1>
        <p className="text-muted-foreground">
          Track assignment progress and iterate from feedback.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Assignments available</p>
          <p className="text-3xl font-semibold">{totalAssignments}</p>
        </article>
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Submitted</p>
          <p className="text-3xl font-semibold">{submittedCount}</p>
        </article>
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Accepted</p>
          <p className="text-3xl font-semibold">{acceptedCount}</p>
        </article>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/student/assignments">Open assignments</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/student/progress">View progress</Link>
        </Button>
      </div>
    </section>
  );
}
