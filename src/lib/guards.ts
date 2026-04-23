import { redirect } from "next/navigation";
import { Role } from "@/generated/prisma";
import { auth } from "@/lib/auth";

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session;
}

export async function requireRole(role: Role) {
  const session = await requireAuth();
  if (session.user.role !== role) {
    redirect(
      session.user.role === Role.INSTRUCTOR ? "/instructor" : "/student",
    );
  }
  return session;
}
