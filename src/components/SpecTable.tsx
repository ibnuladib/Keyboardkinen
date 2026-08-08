import type { Keyboard } from "@/lib/types";

const ROWS: Array<{ label: string; render: (k: Keyboard) => string | null }> = [
  { label: "Type", render: (k) => k.type },
  { label: "Size", render: (k) => k.size },
  { label: "Case material", render: (k) => k.case },
  { label: "Colorway", render: (k) => k.colorway },
  { label: "Mounting", render: (k) => k.mounting },
  { label: "Plate", render: (k) => k.plate },
  { label: "Keycaps", render: (k) => k.keycaps },
  { label: "Tri-mode", render: (k) => (k.triMode === null ? null : k.triMode ? "Yes" : "No") },
  { label: "Sound", render: (k) => k.sound },
  { label: "Switch options", render: (k) => k.switchOptions },
  { label: "Switch type", render: (k) => k.switchType },
  { label: "Software", render: (k) => k.software },
  { label: "Polling rate", render: (k) => (k.pollingHz === null ? null : `${k.pollingHz} Hz`) },
  { label: "Battery", render: (k) => (k.batteryMah === null ? null : `${k.batteryMah.toLocaleString()} mAh`) },
  { label: "Other", render: (k) => k.other },
  { label: "Comments", render: (k) => k.comments },
];

export default function SpecTable({ keyboard }: { keyboard: Keyboard }) {
  return (
    <table className="w-full text-sm">
      <tbody>
        {ROWS.map((row) => {
          const v = row.render(keyboard);
          if (v === null) return null;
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