"use client";

import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORIES, CATEGORY_LABEL, PRIORITIES, PRIORITY_LABEL } from "@/lib/constants";
import type { Stats } from "@/types/ticket";

const CAT_COLOR = {
  billing: "hsl(var(--c-billing))",
  bug: "hsl(var(--c-bug))",
  feature_request: "hsl(var(--c-feature))",
  account: "hsl(var(--c-account))",
  other: "hsl(var(--c-other))",
} as const;

const PRI_COLOR = {
  low: "hsl(var(--p-low))",
  medium: "hsl(var(--p-medium))",
  high: "hsl(var(--p-high))",
  urgent: "hsl(var(--p-urgent))",
} as const;

const tooltipStyle = {
  background: "hsl(var(--popover))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--popover-foreground))",
} as const;

export default function Charts({ stats }: { stats: Stats }) {
  const categoryData = CATEGORIES.map((c) => ({ key: c, name: CATEGORY_LABEL[c], value: stats.by_category[c] ?? 0 }));
  const priorityData = PRIORITIES.map((p) => ({ key: p, name: PRIORITY_LABEL[p], value: stats.by_priority[p] ?? 0 }));
  const categoryTotal = categoryData.reduce((n, d) => n + d.value, 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-[15px]">By category</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <div className="relative size-36 shrink-0" role="img" aria-label="Donut chart of tickets by category">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryTotal ? categoryData : [{ key: "none", name: "None", value: 1 }]}
                  dataKey="value"
                  innerRadius={44}
                  outerRadius={66}
                  paddingAngle={categoryTotal ? 2 : 0}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {(categoryTotal ? categoryData : [{ key: "none" }]).map((d) => (
                    <Cell key={d.key} fill={d.key === "none" ? "hsl(var(--muted))" : CAT_COLOR[d.key as keyof typeof CAT_COLOR]} />
                  ))}
                </Pie>
                {categoryTotal > 0 && <Tooltip contentStyle={tooltipStyle} />}
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-semibold tabular-nums">{categoryTotal}</span>
              <span className="text-[11px] text-muted-foreground">triaged</span>
            </div>
          </div>
          <ul className="min-w-0 flex-1 space-y-1.5 text-sm">
            {categoryData.map((d) => (
              <li key={d.key} className="flex items-center gap-2">
                <span className="size-2 shrink-0 rounded-full" style={{ background: CAT_COLOR[d.key] }} aria-hidden />
                <span className="truncate">{d.name}</span>
                <span className="ml-auto tabular-nums text-muted-foreground">{d.value}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-[15px]">By priority</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-36" role="img" aria-label={`Bar chart of tickets by priority: ${priorityData.map((d) => `${d.name} ${d.value}`).join(", ")}`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                  {priorityData.map((d) => (
                    <Cell key={d.key} fill={PRI_COLOR[d.key]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
