import Link from "next/link";
import { BarChart3, CalendarClock, KanbanSquare, UserRoundSearch } from "lucide-react";
import { signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SubmitButton } from "@/components/forms/submit-button";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const features = [
  { title: "Kanban pipeline", icon: KanbanSquare, body: "Move opportunities from saved to offer with status history." },
  { title: "Deadlines and interviews", icon: CalendarClock, body: "Keep follow-ups, assessments, and interviews visible." },
  { title: "Documents and contacts", icon: UserRoundSearch, body: "Attach resumes, cover letters, recruiters, and referrals." },
  { title: "Analytics dashboard", icon: BarChart3, body: "Understand response rate, monthly momentum, and outcomes." }
];

async function getCurrentUser() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <main>
      <header className="absolute left-0 right-0 top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 text-white">
          <Link href="/" className="text-sm font-semibold tracking-wide">ApplyPilot</Link>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link href="/dashboard"><Button size="sm" className="bg-white text-slate-950 hover:bg-cyan-50">Dashboard</Button></Link>
                <form action={signOut}><SubmitButton size="sm" variant="ghost" className="text-white hover:bg-white/15" pendingText="Signing out...">Sign out</SubmitButton></form>
              </>
            ) : (
              <>
                <Link href="/auth/sign-in"><Button size="sm" variant="ghost" className="text-white hover:bg-white/15">Sign in</Button></Link>
                <Link href="/auth/sign-up"><Button size="sm" className="bg-white text-slate-950 hover:bg-cyan-50">Sign up</Button></Link>
              </>
            )}
          </div>
        </div>
      </header>
      <section className="bg-[linear-gradient(120deg,#083344,#0f766e_55%,#f59e0b)] text-white">
        <div className="mx-auto grid min-h-[88vh] max-w-6xl content-center gap-10 px-4 pb-16 pt-28 md:grid-cols-[1.05fr_0.95fr] md:items-center">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-amber-100">ApplyPilot</p>
            <h1 className="max-w-3xl text-4xl font-bold tracking-normal md:text-6xl">Track every internship and job application in one clean dashboard</h1>
            <p className="mt-5 max-w-2xl text-lg text-cyan-50">
              A production-ready SaaS tracker for students managing applications, interviews, contacts, documents, deadlines, and progress.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? (
                <>
                  <Link href="/dashboard">
                    <Button className="bg-white text-slate-950 hover:bg-cyan-50">Go to dashboard</Button>
                  </Link>
                  <form action={signOut}>
                    <SubmitButton variant="secondary" className="border-white/30 bg-white/10 text-white hover:bg-white/20" pendingText="Signing out...">Sign out</SubmitButton>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/auth/sign-up">
                    <Button className="bg-white text-slate-950 hover:bg-cyan-50">Sign up</Button>
                  </Link>
                  <Link href="/auth/sign-in">
                    <Button variant="secondary" className="border-white/30 bg-white/10 text-white hover:bg-white/20">Sign in</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="rounded-lg border border-white/20 bg-white/12 p-5 shadow-2xl backdrop-blur">
            <div className="grid gap-3">
              {["Frontend Intern", "Backend Developer", "Full-stack Fellowship", "ML Research Internship"].map((item, index) => (
                <div key={item} className="rounded-md bg-white p-4 text-slate-950 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{item}</p>
                      <p className="text-sm text-slate-500">{["Applied", "Interview", "Saved", "Online assessment"][index]}</p>
                    </div>
                    <div className="h-2 w-24 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-teal-600" style={{ width: `${35 + index * 15}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-4 md:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <feature.icon className="h-5 w-5 text-primary" />
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{feature.body}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
