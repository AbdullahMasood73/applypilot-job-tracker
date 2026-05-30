import { AuthForm } from "@/components/forms/auth-form";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <AuthForm mode="sign-up" />
    </main>
  );
}
