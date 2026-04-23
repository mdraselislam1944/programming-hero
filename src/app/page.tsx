import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Role } from "@/generated/prisma";
import { auth } from "@/lib/auth";

const HomePage = async () => {
  const session = await auth();

  if (session?.user?.role === Role.INSTRUCTOR) {
    redirect("/instructor");
  }

  if (session?.user?.role === Role.STUDENT) {
    redirect("/student");
  }

  return (
    <section className="mx-auto grid max-w-3xl gap-6 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
        Programming Hero
      </p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Assignment & Learning Analytics Platform
      </h1>
      <p className="text-lg text-muted-foreground">
        Instructors manage assignments, review submissions, and spot trends.
        Students submit work, track progress, and iterate from feedback.
      </p>
      <div className="flex items-center justify-center gap-3">
        <Button asChild>
          <Link href="/login">Sign in</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/login?as=student">Try demo flow</Link>
        </Button>
      </div>
    </section>
  );
};

export default HomePage;
