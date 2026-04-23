import { Role } from "@/generated/prisma";

import { requireRole } from "@/lib/guards";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole(Role.STUDENT);
  return <>{children}</>;
}
