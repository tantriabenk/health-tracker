"use client";

export interface PillOption<T extends string> {
  value: T;
  label: string;
}

interface PillGroupProps<T extends string> {
  name: string;
  label: string;
  options: PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function PillGroup<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: PillGroupProps<T>) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-ink">{label}</legend>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(option.value)}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-100 active:scale-[0.96] ${
                isSelected
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line bg-surface text-ink hover:bg-muted active:bg-muted"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
