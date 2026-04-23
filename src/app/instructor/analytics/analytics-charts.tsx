"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type StatusDatum = {
  name: string;
  value: number;
};

type DifficultyDatum = {
  difficulty: string;
  acceptanceRate: number;
};

type AssignmentDifficultyDatum = {
  assignment: string;
  needsWorkRate: number;
};

const colors = ["#0f766e", "#eab308", "#dc2626", "#2563eb"];

export function AnalyticsCharts({
  statusData,
  difficultyData,
  difficultAssignments,
}: {
  statusData: StatusDatum[];
  difficultyData: DifficultyDatum[];
  difficultAssignments: AssignmentDifficultyDatum[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <article className="rounded-xl border bg-card p-4">
        <h2 className="text-lg font-semibold">
          Submission status distribution
        </h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                outerRadius={105}
                label
              >
                {statusData.map((entry, index) => (
                  <Cell key={entry.name} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="rounded-xl border bg-card p-4">
        <h2 className="text-lg font-semibold">Acceptance rate by difficulty</h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={difficultyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="difficulty" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar
                dataKey="acceptanceRate"
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="rounded-xl border bg-card p-4 lg:col-span-2">
        <h2 className="text-lg font-semibold">
          Assignments with highest needs-improvement ratio
        </h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={difficultAssignments}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="assignment"
                interval={0}
                angle={-18}
                textAnchor="end"
                height={60}
              />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar
                dataKey="needsWorkRate"
                fill="#dc2626"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </div>
  );
}
