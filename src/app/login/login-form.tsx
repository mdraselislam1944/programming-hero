"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import type { LoginState } from "@/app/login/actions";
import { loginAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";

const initialState: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button className="w-full" type="submit" disabled={pending}>
      {pending ? "Signing in..." : "Sign in"}
    </Button>
  );
}

export function LoginForm({ nextUrl }: { nextUrl?: string }) {
  const [state, action] = useActionState(loginAction, initialState);

  return (
    <form className="grid gap-4 rounded-xl border bg-card p-6" action={action}>
      <input type="hidden" name="next" value={nextUrl ?? ""} />
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="email"
          name="email"
          type="email"
          placeholder="name@example.com"
          required
        />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          className="h-9 rounded-md border bg-background px-3 text-sm"
          id="password"
          name="password"
          type="password"
          placeholder="••••••••"
          required
        />
      </div>
      {state.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
      <SubmitButton />
    </form>
  );
}
