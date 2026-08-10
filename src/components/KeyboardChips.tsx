import type { Keyboard } from "@/lib/types";

// Promote a field to a chip only when its value is short, set, and meaningfully "tag-like".
// The existence of these chips is auto-derived — they mirror the spec table.
const CHIP_FIELDS: Array<{ label: string; key: keyof Keyboard; format?: (k: Keyboard) => string }> = [
  { label: "tri-mode", key: "triMode", format: (k) => (k.triMode === true ? "tri-mode" : "") },
  { label: "mounting", key: "mounting" },
  { label: "size", key: "size" },
  { label: "case", key: "case" },
  { label: "switch_type", key: "switchType" },
  { label: "polling", key: "pollingHz", format: (k) => (k.pollingHz ? `${k.pollingHz}hz` : "") },
];

export default function KeyboardChips({ keyboard, inline = false }: { keyboard: Keyboard; inline?: boolean }) {
  const chips: Array<{ label: string; value: string }> = [];
  for (const row of CHIP_FIELDS) {
    const v = row.format ? row.format(keyboard) : (keyboard[row.key] as string | null);
    if (!v) continue;
    chips.push({ label: row.label, value: v });
    if (chips.length >= 8) break; // ponytail: upper bound, drop if a board legitimately has more
  }
  if (chips.length === 0) return null;
  return (
    <div className={inline ? "" : "mt-3"}>
      {!inline && (
        <div className="mb-1 font-mono text-[10px] tracking-widish text-mute">FEATURES</div>
      )}
      <div className="flex flex-wrap gap-1">
        {chips.map((c) => (
          <span
            key={c.label}
            className="bg-forest px-1.5 py-px font-mono text-[10px] tracking-widish text-bg"
          >
            {c.value.toLowerCase()}
          </span>
        ))}
      </div>
    </div>
  );
}
