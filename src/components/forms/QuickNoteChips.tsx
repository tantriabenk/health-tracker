"use client";

import { useState } from "react";

const PRESET_CHIPS = [
  "Sudah minum obat",
  "Belum minum obat",
  "Pusing / Lemas",
  "Kaki agak bengkak",
  "Habis makan",
];

interface QuickNoteChipsProps {
  placeholder?: string;
  defaultValue?: string | null;
}

export function QuickNoteChips({
  placeholder = "Tambahkan keluhan, obat, atau catatan dokter (opsional)",
  defaultValue,
}: QuickNoteChipsProps) {
  const [notes, setNotes] = useState(defaultValue ?? "");

  function appendChip(chip: string) {
    setNotes((prev) => {
      const trimmed = prev.trim();
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) {
        return prev;
      }
      return trimmed.length > 0 ? `${trimmed}. ${chip}` : chip;
    });
  }

  return (
    <div className="space-y-2.5">
      <label htmlFor="notes" className="block text-sm font-medium text-ink">
        Catatan Tambahan <span className="text-ink-muted">(opsional)</span>
      </label>

      <div className="flex flex-wrap gap-1.5">
        {PRESET_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => appendChip(chip)}
            className="min-h-9 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink hover:bg-muted"
          >
            + {chip}
          </button>
        ))}
      </div>

      <textarea
        id="notes"
        name="notes"
        rows={2}
        maxLength={500}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-line bg-surface p-3 text-base text-ink placeholder:text-ink-muted focus:border-accent"
      />
    </div>
  );
}
