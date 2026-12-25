export const Bar = ({ label, value, max, plain, hint }: { label: string; value: number; max: number; plain?: boolean; hint?: string }) => (
  <span className="bar" data-of={label} title={hint}><span>{label}</span><i><b style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} data-low={(!plain && value / max < 0.45) || undefined} /></i><em>{Math.round(value)}</em></span>
);

