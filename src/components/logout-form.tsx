"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { logoutAction } from "@/components/logout-action";
import { Button } from "@/components/ui/button";
import { logoutFormSchema } from "@/lib/form-schemas";

export function LogoutForm() {
  const [isPending, startTransition] = useTransition();
  const { handleSubmit } = useForm({
    resolver: zodResolver(logoutFormSchema as never),
  });

  const onSubmit = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Button type="submit" variant="outline" size="sm" disabled={isPending}>
        {isPending ? "Logging out..." : "Logout"}
      </Button>
    </form>
  );
}
