import Link from "next/link";
import { LogoutForm } from "@/components/logout-form";
import { Button } from "@/components/ui/button";
import { Role } from "@/generated/prisma";
import { auth } from "@/lib/auth";

export async function AppNav() {
  const session = await auth();

  return (
    <header className="border-b bg-card/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link className="text-sm font-semibold tracking-wide" href="/">
          Learning Analytics
        </Link>
        <nav className="flex items-center gap-2">
          {!session?.user ? (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link href="/signup">Sign up</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/login">Login</Link>
              </Button>
            </>
          ) : (
            <>
              {session.user.role === Role.INSTRUCTOR ? (
                <>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/instructor/assignments">Assignments</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/instructor/submissions">Submissions</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/instructor/analytics">Analytics</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/student/assignments">Assignments</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/student/progress">Progress</Link>
                  </Button>
                </>
              )}
              <LogoutForm />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
