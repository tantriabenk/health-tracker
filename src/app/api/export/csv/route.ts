import { NextResponse, type NextRequest } from "next/server";
import { getHistoryEntries } from "@/db/queries/history-queries";
import { getActivePatients } from "@/db/queries/patient-queries";
import { resolveActivePatient } from "@/lib/active-patient";
import { isAuthenticated } from "@/lib/auth";
import {
  EDEMA_LABELS,
  GLUCOSE_CONTEXT_LABELS,
  formatDateTimeId,
} from "@/lib/formatters";

function escapeCsv(value: string | number | null | undefined): string {
  const raw = value == null ? "" : String(value);
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export async function GET(request: NextRequest) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const scope = request.nextUrl.searchParams.get("scope") === "all" ? "all" : "active";
  const targetPatients =
    scope === "all"
      ? await getActivePatients()
      : await resolveActivePatient().then((res) =>
          res.activePatient ? [res.activePatient] : []
        );

  const header = [
    "Waktu Pemeriksaan",
    "Anggota Keluarga",
    "Kategori",
    "Nilai Utama",
    "Detail / Konteks",
    "Sumber",
    "Fasilitas / Dokter",
    "Catatan",
  ];

  const rows: string[] = [header.map(escapeCsv).join(",")];

  for (const member of targetPatients) {
    const entries = await getHistoryEntries(member.id, "all", "all");

    for (const entry of entries) {
      let category = "";
      let primaryValue = "";
      let detail = "";

      if (entry.kind === "glucose") {
        category = "Gula Darah";
        primaryValue = `${entry.log.valueMgDl} mg/dL`;
        detail = GLUCOSE_CONTEXT_LABELS[entry.log.readingContext];
        if (entry.log.hba1c) detail += ` | HbA1c ${entry.log.hba1c}%`;
      } else if (entry.kind === "bp") {
        category = "Tensi & Nadi";
        primaryValue = `${entry.log.systolic}/${entry.log.diastolic} mmHg`;
        detail = entry.log.pulse ? `Nadi ${entry.log.pulse} bpm` : "";
      } else if (entry.kind === "weight") {
        category = "Berat Badan";
        primaryValue = `${Number(entry.log.weightKg).toFixed(1)} kg`;
        detail = `Bengkak: ${EDEMA_LABELS[entry.log.edemaLevel]}`;
      } else {
        category = "Lab Ginjal & Darah";
        const parts: string[] = [];
        if (entry.log.creatinine) parts.push(`Kreatinin ${entry.log.creatinine}`);
        if (entry.log.urea) parts.push(`Ureum ${entry.log.urea}`);
        if (entry.log.egfr) parts.push(`eGFR ${entry.log.egfr}`);
        if (entry.log.potassium) parts.push(`Kalium ${entry.log.potassium}`);
        if (entry.log.hemoglobin) parts.push(`Hb ${entry.log.hemoglobin}`);
        if (entry.log.uricAcid) parts.push(`Asam Urat ${entry.log.uricAcid}`);
        if (entry.log.sodium) parts.push(`Natrium ${entry.log.sodium}`);
        if (entry.log.chloride) parts.push(`Klorida ${entry.log.chloride}`);
        if (entry.log.urineProtein) parts.push(`Protein Urin ${entry.log.urineProtein}`);
        primaryValue = parts.slice(0, 3).join("; ");
        detail = parts.slice(3).join("; ");
      }

      const sourceLabel = entry.log.sourceType === "clinic" ? "RS / Dokter" : "Mandiri (Rumah)";
      rows.push(
        [
          formatDateTimeId(entry.log.recordedAt),
          member.name,
          category,
          primaryValue,
          detail,
          sourceLabel,
          entry.log.facilityName ?? "",
          entry.log.notes ?? "",
        ]
          .map(escapeCsv)
          .join(",")
      );
    }
  }

  // Prefix UTF-8 BOM so Excel opens Indonesian characters cleanly.
  const csvContent = `\uFEFF${rows.join("\r\n")}`;
  const slug =
    scope === "all"
      ? "semua-keluarga"
      : (targetPatients[0]?.name ?? "keluarga").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="catatan-kesehatan-${slug}-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
