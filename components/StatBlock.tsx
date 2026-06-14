export default function StatBlock({
  value,
  label,
  accent = false,
}: {
  value: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="statblock">
      <div
        className="statblock-value stat"
        style={accent ? { color: "var(--violet)" } : undefined}
      >
        {value}
      </div>
      <div className="statblock-label">{label}</div>
    </div>
  );
}
