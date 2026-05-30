import Link from "next/link";
import { BriefcaseBusiness, CalendarDays, KanbanSquare, LayoutDashboard, LogOut, Plus } from "lucide-react";
import { signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/forms/submit-button";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/applications", label: "Applications", icon: BriefcaseBusiness },
  { href: "/dashboard/kanban", label: "Kanban", icon: KanbanSquare },
  { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays }
];

export function DashboardShell({ children, email }: { children: React.ReactNode; email?: string }) {
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-card p-4 lg:block">
        <Link href="/dashboard" className="mb-8 flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <BriefcaseBusiness className="h-5 w-5" />
          </span>
          ApplyPilot
        </Link>
        <nav className="space-y-1">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4 space-y-3">
          <Link href="/dashboard/applications/new">
            <Button className="w-full">
              <Plus className="h-4 w-4" />
              New application
            </Button>
          </Link>
          <form action={signOut}>
            <SubmitButton variant="ghost" className="w-full justify-start" pendingText="Signing out...">
              <LogOut className="h-4 w-4" />
              Sign out
            </SubmitButton>
          </form>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <Link href="/dashboard" className="font-semibold">ApplyPilot</Link>
            <Link href="/dashboard/applications/new"><Button size="sm">New</Button></Link>
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="whitespace-nowrap rounded-md border bg-card px-3 py-1.5 text-sm">
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
