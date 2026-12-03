"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface GlucosePoint {
  label: string;
  value: number;
  contextLabel: string;
}

interface GlucoseTrendChartProps {
  data: GlucosePoint[];
  periodLabel: string;
}

export function GlucoseTrendChart({ data, periodLabel }: GlucoseTrendChartProps) {
  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
      <div>
        <h2 className="text-base font-semibold text-ink">
          Tren Gula Darah ({periodLabel})
        </h2>
        <p className="text-xs text-ink-muted">
          Area hijau muda menandai rentang target umum 70 sampai 180 mg/dL.
        </p>
      </div>

      {data.length < 2 ? (
        <p className="flex h-56 items-center justify-center rounded-lg bg-canvas px-4 text-center text-sm text-ink-muted">
          Butuh minimal 2 catatan gula darah pada periode ini untuk menampilkan grafik tren.
        </p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <ReferenceArea y1={70} y2={180} fill="#0F766E" fillOpacity={0.08} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                tickLine={false}
                domain={["dataMin - 15", "dataMax + 15"]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  borderRadius: "8px",
                  color: "var(--text-primary)",
                  fontSize: "12px",
                }}
                formatter={(value) => [`${value} mg/dL`, "Gula Darah"]}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#0F766E"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#0F766E" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
