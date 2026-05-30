"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { BriefcaseBusiness } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/forms/form-field";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { signInSchema, signUpSchema } from "@/lib/validators/auth";

type AuthValues = {
  email: string;
  password: string;
  full_name?: string;
};

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const schema = mode === "sign-up" ? signUpSchema : signInSchema;
  const form = useForm<AuthValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: AuthValues) {
    setLoading(true);
    setError(null);
    const supabase = createSupabaseBrowserClient();
    const result =
      mode === "sign-up"
        ? await supabase.auth.signUp({ email: values.email, password: values.password, options: { data: { full_name: values.full_name ?? "" } } })
        : await supabase.auth.signInWithPassword({ email: values.email, password: values.password });

    setLoading(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md shadow-soft">
      <CardHeader>
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <BriefcaseBusiness className="h-5 w-5" />
        </div>
        <CardTitle>{mode === "sign-up" ? "Create your ApplyPilot account" : "Welcome back"}</CardTitle>
        <CardDescription>{mode === "sign-up" ? "Start tracking every application with a clean workflow." : "Sign in to your dashboard."}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {mode === "sign-up" ? (
            <FormField label="Full name" required hint="Use the name you want shown in your portfolio app account.">
              <Input placeholder="Full name" {...form.register("full_name")} />
              {form.formState.errors.full_name ? <p className="mt-1 text-xs text-rose-700">{form.formState.errors.full_name.message}</p> : null}
            </FormField>
          ) : null}
          <FormField label="Email address" required hint="Use the email you will sign in with.">
            <Input type="email" placeholder="you@example.com" {...form.register("email")} />
            {form.formState.errors.email ? <p className="mt-1 text-xs text-rose-700">{String(form.formState.errors.email.message)}</p> : null}
          </FormField>
          <FormField label="Password" required hint="Minimum 6 characters.">
            <Input type="password" placeholder="Enter your password" {...form.register("password")} />
            {form.formState.errors.password ? <p className="mt-1 text-xs text-rose-700">{String(form.formState.errors.password.message)}</p> : null}
          </FormField>
          {error ? <p className="rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
          <Button className="w-full" disabled={loading}>
            {loading ? "Working..." : mode === "sign-up" ? "Sign up" : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          {mode === "sign-up" ? "Already have an account? " : "New here? "}
          <Link className="font-medium text-primary" href={mode === "sign-up" ? "/auth/sign-in" : "/auth/sign-up"}>
            {mode === "sign-up" ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
