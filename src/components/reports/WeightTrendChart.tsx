"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface WeightPoint {
  label: string;
  weight: number;
}

interface WeightTrendChartProps {
  data: WeightPoint[];
  periodLabel: string;
}

export function WeightTrendChart({ data, periodLabel }: WeightTrendChartProps) {
  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
      <div>
        <h2 className="text-base font-semibold text-ink">
          Tren Berat Badan ({periodLabel})
        </h2>
        <p className="text-xs text-ink-muted">
          Memantau kestabilan berat badan dan mendeteksi retensi cairan secara dini.
        </p>
      </div>

      {data.length < 2 ? (
        <p className="flex h-56 items-center justify-center rounded-lg bg-canvas px-4 text-center text-sm text-ink-muted">
          Butuh minimal 2 catatan berat badan pada periode ini untuk menampilkan grafik tren.
        </p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                tickLine={false}
                domain={["dataMin - 1", "dataMax + 1"]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  borderRadius: "8px",
                  color: "var(--text-primary)",
                  fontSize: "12px",
                }}
                formatter={(value) => [`${value} kg`, "Berat Badan"]}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#0F766E"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#0F766E" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
