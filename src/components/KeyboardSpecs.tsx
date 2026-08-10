import type { Keyboard } from "@/lib/types";

const ROWS: Array<{ label: string; key: keyof Keyboard; format?: (k: Keyboard) => string }> = [
  { label: "type", key: "type" },
  { label: "size", key: "size" },
  { label: "case", key: "case" },
  { label: "colorway", key: "colorway" },
  { label: "mounting", key: "mounting" },
  { label: "plate", key: "plate" },
  { label: "keycaps", key: "keycaps" },
  {
    label: "tri_mode",
    key: "triMode",
    format: (k) => (k.triMode === null ? "" : k.triMode ? "yes" : "no"),
  },
  { label: "sound", key: "sound" },
  { label: "switch_opts", key: "switchOptions" },
  { label: "switch_type", key: "switchType" },
  { label: "software", key: "software" },
  {
    label: "polling_hz",
    key: "pollingHz",
    format: (k) => (k.pollingHz === null ? "" : `${k.pollingHz}`),
  },
  {
    label: "battery_mah",
    key: "batteryMah",
    format: (k) => (k.batteryMah === null ? "" : k.batteryMah.toLocaleString()),
  },
  { label: "notes", key: "other" },
];

export default function KeyboardSpecs({ keyboard }: { keyboard: Keyboard }) {
  const presentRows = ROWS.filter((row) =>
    row.format ? row.format(keyboard) : (keyboard[row.key] as string | null)
  );

  return (
    <section>
      <div className="flex items-baseline justify-between border-t border-forest pt-1">
        <span className="font-mono text-[10px] tracking-widish text-ink">SPECS</span>
        <span className="tabular font-mono text-[10px] tracking-widish text-mute">
          {presentRows.length}/{ROWS.length} populated
        </span>
      </div>
      <dl className="grid grid-cols-[max-content_1fr_max-content_1fr_max-content_1fr] gap-x-4 gap-y-0.5 border-t border-rule pt-1 font-mono text-[11px]">
        {presentRows.map((row) => {
          const v = row.format ? row.format(keyboard) : (keyboard[row.key] as string | null);
          return (
            <span key={row.label} className="contents">
              <dt className="tracking-widish text-mute">{row.label}</dt>
              <dd className="truncate text-ink">{v}</dd>
            </span>
          );
        })}
        {presentRows.length === 0 && (
          <span className="col-span-full text-mute">// no specs</span>
        )}
      </dl>
    </section>
  );
}
