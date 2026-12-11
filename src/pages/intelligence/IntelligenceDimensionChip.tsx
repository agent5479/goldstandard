import type { CSSProperties } from 'react';

interface IntelligenceDimensionChipProps {
  label: string;
  shortLabel?: string;
  color: string;
  icon?: string;
  active: boolean;
  onSelect: () => void;
}

export default function IntelligenceDimensionChip({
  label,
  color,
  icon,
  active,
  onSelect,
}: IntelligenceDimensionChipProps) {
  return (
    <button
      type="button"
      className={`intelligence-dimension-chip${active ? ' is-active' : ''}`}
      style={{ '--chip-color': color } as CSSProperties}
      aria-pressed={active}
      aria-label={`Show ${label} column`}
      onClick={onSelect}
    >
      {icon && (
        <span className="intelligence-dimension-chip-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="intelligence-dimension-chip-label">{label}</span>
    </button>
  );
}
