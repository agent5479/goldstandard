import type { CSSProperties, ReactNode } from 'react';

export type FilterOrderRole = 'filter' | 'order' | 'filter-and-order';

interface IntelligenceFilterBadgeProps {
  label: string;
  color: string;
  description: string;
  icon?: ReactNode;
  active: boolean;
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
  active,
  orderNumber,
  orderRole,
  onToggle,
}: IntelligenceFilterBadgeProps) {
  const roleSuffix = active ? formatRoleLabel(orderNumber, orderRole) : '';
  const isOrdering = active && (orderRole === 'order' || orderRole === 'filter-and-order');

  return (
    <button
      type="button"
      className={`intelligence-filter-badge${active ? ' is-active' : ''}${isOrdering ? ' is-ordering' : ''}`}
      style={{ '--filter-badge-color': color } as CSSProperties}
      aria-pressed={active}
      aria-label={`${active ? 'Remove' : 'Apply'} filter${roleSuffix}: ${label}`}
      title={roleSuffix ? `${label}${roleSuffix} — ${description}` : description}
      onClick={onToggle}
    >
      {active && (
        <span
          className={`intelligence-filter-badge-check${orderNumber !== undefined ? ' intelligence-filter-badge-check--order' : ''}`}
          aria-hidden="true"
        >
          {orderNumber ?? '✓'}
        </span>
      )}
      {icon ?? <span className="intelligence-filter-badge-dot" style={{ background: color }} aria-hidden="true" />}
      <span className="intelligence-filter-badge-label">{label}</span>
    </button>
  );
}
