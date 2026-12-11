import type { CSSProperties, ReactNode } from 'react';

export type FilterOrderRole = 'filter' | 'order' | 'filter-and-order';
export type FilterBadgeState = 'neutral' | 'include' | 'exclude';

interface IntelligenceFilterBadgeProps {
  label: string;
  color: string;
  description: string;
  icon?: ReactNode;
  active?: boolean;
  filterState?: FilterBadgeState;
  orderNumber?: number;
  orderRole?: FilterOrderRole;
  onToggle: () => void;
}

function formatRoleLabel(orderNumber?: number, orderRole?: FilterOrderRole): string {
  if (orderNumber === undefined) return '';
  if (orderRole === 'filter-and-order') return ` #${orderNumber} (filters & orders)`;
  if (orderRole === 'order') return ` #${orderNumber} (orders)`;
  return ` #${orderNumber} (filters)`;
}

export default function IntelligenceFilterBadge({
  label,
  color,
  description,
  icon,
  active = false,
  filterState,
  orderNumber,
  orderRole,
  onToggle,
}: IntelligenceFilterBadgeProps) {
  const state: FilterBadgeState = filterState ?? (active ? 'include' : 'neutral');
  const isIncluded = state === 'include';
  const isExcluded = state === 'exclude';
  const roleSuffix = isIncluded ? formatRoleLabel(orderNumber, orderRole) : '';
  const isOrdering = isIncluded && (orderRole === 'order' || orderRole === 'filter-and-order');

  const ariaAction =
    state === 'neutral'
      ? `Include ${label} (click again to exclude)`
      : state === 'include'
        ? `Included${roleSuffix}: ${label} — click to exclude`
        : `Excluded: ${label} — click to clear`;

  return (
    <button
      type="button"
      className={`intelligence-filter-badge${isIncluded ? ' is-active' : ''}${isExcluded ? ' is-excluded' : ''}${isOrdering ? ' is-ordering' : ''}`}
      style={{ '--filter-badge-color': color } as CSSProperties}
      aria-pressed={isIncluded || isExcluded}
      aria-label={ariaAction}
      title={
        isExcluded
          ? `Excluded: ${label} (click to clear) — ${description}`
          : roleSuffix
            ? `${label}${roleSuffix} (click to exclude) — ${description}`
            : `${label} (1st click include · 2nd click exclude) — ${description}`
      }
      onClick={onToggle}
    >
      {isIncluded && (
        <span
          className={`intelligence-filter-badge-check${orderNumber !== undefined ? ' intelligence-filter-badge-check--order' : ''}`}
          aria-hidden="true"
        >
          {orderNumber !== undefined ? `✓${orderNumber}` : '✓'}
        </span>
      )}
      {isExcluded && (
        <span
          className="intelligence-filter-badge-check intelligence-filter-badge-check--exclude"
          aria-hidden="true"
        >
          ✕
        </span>
      )}
      {icon ?? <span className="intelligence-filter-badge-dot" style={{ background: color }} aria-hidden="true" />}
      <span className="intelligence-filter-badge-label">{label}</span>
    </button>
  );
}
