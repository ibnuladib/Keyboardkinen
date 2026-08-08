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
    format: (k) => (k.batteryMah === null ? "" : `${k.batteryMah.toLocaleString()}`),
  },
  { label: "notes", key: "other" },
];

export default function SpecTable({ keyboard }: { keyboard: Keyboard }) {
  return (
    <div className="border border-rule bg-bg">
      <table className="w-full font-mono text-[12px]">
        <tbody>
          {ROWS.map((row, i) => {
            const v = row.format ? row.format(keyboard) : (keyboard[row.key] as string | null);
            if (!v) return null;
            return (
              <tr key={row.label} className="border-b border-rule last:border-b-0">
                <th className="w-32 border-r border-rule bg-rule/30 px-2 py-1 text-left font-normal tracking-widish text-mute">
                  {row.label}
                </th>
                <td className="px-2 py-1 text-ink">{v}</td>
                <td className="w-8 px-2 py-1 text-right tabular text-[9px] text-mute">
                  {String(i + 1).padStart(2, "0")}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}