"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

type ChartRow = {
  name: string;
  value: number;
};

type AnalyticsChartsProps = {
  statusCounts: ChartRow[];
  fitScoreDistribution: ChartRow[];
  missingSkillCounts: ChartRow[];
  companyCounts: ChartRow[];
  locationCounts: ChartRow[];
  weeklyActivity: ChartRow[];
};

const colors = ["#587a67", "#d86449", "#d8a84b", "#172033", "#8aa39a", "#e49a85", "#6b7280", "#a3a3a3"];

export function AnalyticsCharts({
  statusCounts,
  fitScoreDistribution,
  missingSkillCounts,
  companyCounts,
  locationCounts,
  weeklyActivity
}: AnalyticsChartsProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <ChartPanel title="Applications by status">
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={statusCounts} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
              {statusCounts.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <Legend rows={statusCounts} />
      </ChartPanel>

      <BarPanel title="Fit score distribution" data={fitScoreDistribution} />
      <BarPanel title="Top missing skills" data={missingSkillCounts} />
      <BarPanel title="Jobs by company" data={companyCounts} />
      <BarPanel title="Jobs by location" data={locationCounts} />
      <BarPanel title="Weekly application activity" data={weeklyActivity.length ? weeklyActivity : [{ name: "No applied dates", value: 0 }]} />
    </div>
  );
}

function ChartPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function BarPanel({ title, data }: { title: string; data: ChartRow[] }) {
  return (
    <ChartPanel title={title}>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 12, right: 12 }}>
          <CartesianGrid stroke="#e8eeeb" horizontal={false} />
          <XAxis type="number" allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={118} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="value" radius={[0, 6, 6, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
}

function Legend({ rows }: { rows: ChartRow[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {rows.map((row, index) => (
        <div key={row.name} className="flex items-center justify-between rounded-md bg-mist px-3 py-2 text-sm">
          <span className="flex items-center gap-2 text-ink/70">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
            {row.name}
          </span>
          <span className="font-semibold text-ink">{row.value}</span>
        </div>
      ))}
    </div>
  );
}
