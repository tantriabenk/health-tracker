"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface BpPoint {
  label: string;
  systolic: number;
  diastolic: number;
}

interface BpTrendChartProps {
  data: BpPoint[];
  periodLabel: string;
}

export function BpTrendChart({ data, periodLabel }: BpTrendChartProps) {
  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
      <div>
        <h2 className="text-base font-semibold text-ink">
          Tren Tekanan Darah Sistolik & Diastolik ({periodLabel})
        </h2>
        <p className="text-xs text-ink-muted">
          Garis putus menandai batas acuan 130/80 mmHg.
        </p>
      </div>

      {data.length < 2 ? (
        <p className="flex h-56 items-center justify-center rounded-lg bg-canvas px-4 text-center text-sm text-ink-muted">
          Butuh minimal 2 catatan tensi pada periode ini untuk menampilkan grafik tren.
        </p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <ReferenceLine y={130} stroke="#0F766E" strokeDasharray="4 4" strokeOpacity={0.6} />
              <ReferenceLine y={80} stroke="#B45309" strokeDasharray="4 4" strokeOpacity={0.6} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                tickLine={false}
                domain={["dataMin - 10", "dataMax + 10"]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  borderRadius: "8px",
                  color: "var(--text-primary)",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line
                type="monotone"
                dataKey="systolic"
                name="Sistolik (Atas)"
                stroke="#0F766E"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#0F766E" }}
              />
              <Line
                type="monotone"
                dataKey="diastolic"
                name="Diastolik (Bawah)"
                stroke="#B45309"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#B45309" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
