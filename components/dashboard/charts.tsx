"use client";

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getStatusLabel } from "@/lib/utils";

const palette = ["#0f766e", "#0891b2", "#4f46e5", "#f59e0b", "#10b981", "#e11d48", "#71717a", "#78716c"];

export function StatusChart({ data }: { data: { status: string; total: number }[] }) {
  if (data.length === 0) return <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">No applications yet</div>;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="total" nameKey="status" outerRadius={92} label={({ status }) => getStatusLabel(status)}>
          {data.map((entry, index) => <Cell key={entry.status} fill={palette[index % palette.length]} />)}
        </Pie>
        <Tooltip formatter={(value, name) => [value, getStatusLabel(String(name))]} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function OverTimeChart({ data }: { data: { month: string; total: number }[] }) {
  if (data.length === 0) return <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">No timeline data yet</div>;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="total" stroke="#0f766e" strokeWidth={3} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function MiniBarChart({ data }: { data: { status: string; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data}>
        <XAxis dataKey="status" tickFormatter={getStatusLabel} hide />
        <YAxis allowDecimals={false} />
        <Tooltip labelFormatter={getStatusLabel} />
        <Bar dataKey="total" fill="#0f766e" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
