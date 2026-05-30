"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PriorityBadge, StatusBadge } from "@/components/applications/status-badge";
import type { Application } from "@/lib/types/database";
import { applicationStatuses, jobTypes, priorities, sources, workModes } from "@/lib/validators/application";
import { formatCurrency, formatDate } from "@/lib/utils";

function optionList(values: readonly string[]) {
  return values.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>);
}

export function ApplicationsTable({ applications }: { applications: Application[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [workMode, setWorkMode] = useState("all");
  const [jobType, setJobType] = useState("all");
  const [priority, setPriority] = useState("all");
  const [source, setSource] = useState("all");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("deadline_date");

  const filtered = useMemo(() => {
    return applications
      .filter((app) => `${app.company} ${app.title}`.toLowerCase().includes(query.toLowerCase()))
      .filter((app) => status === "all" || app.status === status)
      .filter((app) => workMode === "all" || app.work_mode === workMode)
      .filter((app) => jobType === "all" || app.job_type === jobType)
      .filter((app) => priority === "all" || app.priority === priority)
      .filter((app) => source === "all" || app.source === source)
      .filter((app) => !location || `${app.country ?? ""} ${app.location ?? ""}`.toLowerCase().includes(location.toLowerCase()))
      .sort((a, b) => {
        if (sort === "priority") return { high: 0, medium: 1, low: 2 }[a.priority] - { high: 0, medium: 1, low: 2 }[b.priority];
        const av = a[sort as "deadline_date" | "applied_date" | "created_at"] ?? "9999-12-31";
        const bv = b[sort as "deadline_date" | "applied_date" | "created_at"] ?? "9999-12-31";
        return av.localeCompare(bv);
      });
  }, [applications, query, status, workMode, jobType, priority, source, location, sort]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-8">
        <label className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search company or title" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <Select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{optionList(applicationStatuses)}</Select>
        <Select value={workMode} onChange={(event) => setWorkMode(event.target.value)}><option value="all">All modes</option>{optionList(workModes)}</Select>
        <Select value={jobType} onChange={(event) => setJobType(event.target.value)}><option value="all">All types</option>{optionList(jobTypes)}</Select>
        <Select value={priority} onChange={(event) => setPriority(event.target.value)}><option value="all">All priorities</option>{optionList(priorities)}</Select>
        <Select value={source} onChange={(event) => setSource(event.target.value)}><option value="all">All sources</option>{optionList(sources)}</Select>
        <Select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="deadline_date">Sort deadline</option>
          <option value="applied_date">Sort applied</option>
          <option value="created_at">Sort created</option>
          <option value="priority">Sort priority</option>
        </Select>
      </div>
      <Input placeholder="Filter country or location" value={location} onChange={(event) => setLocation(event.target.value)} />
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Compensation</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((app) => (
              <TableRow key={app.id}>
                <TableCell>
                  <p className="font-medium">{app.company}</p>
                  <p className="text-sm text-muted-foreground">{app.title}</p>
                </TableCell>
                <TableCell><StatusBadge status={app.status} /></TableCell>
                <TableCell><PriorityBadge priority={app.priority} /></TableCell>
                <TableCell>{formatDate(app.deadline_date)}</TableCell>
                <TableCell>{[app.location, app.country].filter(Boolean).join(", ") || "Remote/unspecified"}</TableCell>
                <TableCell>{formatCurrency(app.salary_min, app.salary_max, app.currency)}</TableCell>
                <TableCell className="text-right"><Link href={`/dashboard/applications/${app.id}`}><Button variant="secondary" size="sm">Open</Button></Link></TableCell>
              </TableRow>
            ))}
            {!filtered.length ? (
              <TableRow><TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No applications match your filters.</TableCell></TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
