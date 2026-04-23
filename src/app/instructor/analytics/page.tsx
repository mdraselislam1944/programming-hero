import { AnalyticsCharts } from "@/app/instructor/analytics/analytics-charts";
import { type Difficulty, Role, SubmissionStatus } from "@/generated/prisma";
import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";

export default async function InstructorAnalyticsPage() {
  const session = await requireRole(Role.INSTRUCTOR);

  const assignments = await prisma.assignment.findMany({
    where: {
      instructorId: session.user.id,
    },
    include: {
      submissions: {
        select: {
          status: true,
        },
      },
    },
  });

  const statusMap = new Map<SubmissionStatus, number>([
    [SubmissionStatus.ACCEPTED, 0],
    [SubmissionStatus.PENDING, 0],
    [SubmissionStatus.NEEDS_IMPROVEMENT, 0],
  ]);

  const difficultyBucket: Record<
    Difficulty,
    { total: number; accepted: number }
  > = {
    BEGINNER: { total: 0, accepted: 0 },
    INTERMEDIATE: { total: 0, accepted: 0 },
    ADVANCED: { total: 0, accepted: 0 },
  };

  const difficultAssignments: Array<{
    assignment: string;
    needsWorkRate: number;
  }> = [];

  for (const assignment of assignments) {
    const total = assignment.submissions.length;
    let needsWork = 0;

    for (const submission of assignment.submissions) {
      statusMap.set(
        submission.status,
        (statusMap.get(submission.status) ?? 0) + 1,
      );
      difficultyBucket[assignment.difficulty].total += 1;

      if (submission.status === SubmissionStatus.ACCEPTED) {
        difficultyBucket[assignment.difficulty].accepted += 1;
      }

      if (submission.status === SubmissionStatus.NEEDS_IMPROVEMENT) {
        needsWork += 1;
      }
    }

    if (total > 0) {
      difficultAssignments.push({
        assignment: assignment.title,
        needsWorkRate: Number(((needsWork / total) * 100).toFixed(1)),
      });
    }
  }

  const statusData = Array.from(statusMap.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  const difficultyData = Object.entries(difficultyBucket).map(
    ([difficulty, values]) => ({
      difficulty,
      acceptanceRate:
        values.total === 0
          ? 0
          : Number(((values.accepted / values.total) * 100).toFixed(1)),
    }),
  );

  difficultAssignments.sort((a, b) => b.needsWorkRate - a.needsWorkRate);

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Learning analytics</h1>
        <p className="text-sm text-muted-foreground">
          Visualize submission outcomes to identify difficult topics and
          coaching opportunities.
        </p>
      </div>
      <AnalyticsCharts
        statusData={statusData}
        difficultyData={difficultyData}
        difficultAssignments={difficultAssignments.slice(0, 8)}
      />
    </section>
  );
}
