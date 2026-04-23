import Link from "next/link";
import { redirect } from "next/navigation";

import { SignupForm } from "@/app/signup/signup-form";
import { Role } from "@/generated/prisma";
import { auth } from "@/lib/auth";

export default async function SignupPage() {
  const session = await auth();

  if (session?.user?.role === Role.INSTRUCTOR) {
    redirect("/instructor");
  }

  if (session?.user?.role === Role.STUDENT) {
    redirect("/student");
  }

  return (
    <section className="mx-auto grid w-full max-w-md gap-4">
      <h1 className="text-2xl font-semibold">Create your account</h1>
      <p className="text-sm text-muted-foreground">
        Join as a student or instructor and start using the platform right away.
      </p>
      <SignupForm />
      <p className="text-center text-sm text-muted-foreground">
        Want to sign in instead?{" "}
        <Link className="underline" href="/login">
          Go to login
        </Link>
      </p>
    </section>
  );
}
