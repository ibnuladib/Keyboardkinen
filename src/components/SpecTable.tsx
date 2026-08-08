import type { Keyboard } from "@/lib/types";

const ROWS: Array<{ label: string; key: keyof Keyboard; format?: (k: Keyboard) => string }> = [
  { label: "Type", key: "type" },
  { label: "Size", key: "size" },
  { label: "Case material", key: "case" },
  { label: "Colorway", key: "colorway" },
  { label: "Mounting", key: "mounting" },
  { label: "Plate", key: "plate" },
  { label: "Keycaps", key: "keycaps" },
  {
    label: "Tri-mode",
    key: "triMode",
    format: (k) => (k.triMode === null ? "" : k.triMode ? "Yes" : "No"),
  },
  { label: "Sound", key: "sound" },
  { label: "Switch options", key: "switchOptions" },
  { label: "Switch type", key: "switchType" },
  { label: "Software", key: "software" },
  {
    label: "Polling rate",
    key: "pollingHz",
    format: (k) => (k.pollingHz === null ? "" : `${k.pollingHz} Hz`),
  },
  {
    label: "Battery",
    key: "batteryMah",
    format: (k) => (k.batteryMah === null ? "" : `${k.batteryMah.toLocaleString()} mAh`),
  },
  { label: "Other", key: "other" },
  { label: "Comments", key: "comments" },
];

export default function SpecTable({ keyboard }: { keyboard: Keyboard }) {
  return (
    <table className="w-full text-sm">
      <tbody>
        {ROWS.map((row) => {
          const v = row.format ? row.format(keyboard) : (keyboard[row.key] as string | null);
          if (!v) return null;
          return (
            <tr key={row.label} className="border-b border-line last:border-b-0">
              <th className="w-40 py-2 text-left font-normal text-muted">{row.label}</th>
              <td className="py-2 text-ink">{v}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}