import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/login/login-form";
import { Role } from "@/generated/prisma";
import { auth } from "@/lib/auth";

type Props = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const [session, params] = await Promise.all([auth(), searchParams]);

  if (session?.user?.role === Role.INSTRUCTOR) {
    redirect("/instructor");
  }

  if (session?.user?.role === Role.STUDENT) {
    redirect("/student");
  }

  return (
    <section className="mx-auto grid w-full max-w-md gap-4">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="text-sm text-muted-foreground">
        Use your instructor or student account to access your workspace.
      </p>
      <LoginForm nextUrl={params.next} />
      <p className="text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link className="underline" href="/signup">
          Create an account
        </Link>
      </p>
    </section>
  );
}
