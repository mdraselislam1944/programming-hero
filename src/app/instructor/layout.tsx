import { Role } from "@/generated/prisma";

import { requireRole } from "@/lib/guards";

export default async function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole(Role.INSTRUCTOR);

  return <>{children}</>;
}
