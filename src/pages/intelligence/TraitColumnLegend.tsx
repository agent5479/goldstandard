import {
  INSTINCT_SUBTYPE_META,
  NEURO_PATTERN_META,
  SOCIAL_PATTERN_META,
} from '../../data/dogIntelligence';

interface TraitColumnLegendProps {
  dimension: 'inst' | 'neuro' | 'soc' | null;
}

export default function TraitColumnLegend({ dimension }: TraitColumnLegendProps) {
  if (!dimension) return null;

  const isInst = dimension === 'inst';
  const isSoc = dimension === 'soc';
  const items = isInst
    ? INSTINCT_SUBTYPE_META
    : isSoc
      ? SOCIAL_PATTERN_META
      : NEURO_PATTERN_META;
  const title = isInst
    ? 'Instinct column key'
    : isSoc
      ? 'Dog-social friction column key'
      : 'Neuroticism column key';
  const multiNote = isInst
    ? 'Divided tile = multiple instincts (tile area = share, vividness = strength)'
    : isSoc
      ? 'Divided tile = dominant social/antisocial patterns (10 = high friction, 1 = soft tolerance)'
      : 'Divided tile = multiple patterns (tile area = share, vividness = strength)';
  const splitGradient = isInst
    ? 'linear-gradient(90deg, #8BC45A 0%, #8BC45A 58%, #4DB892 58%, #4DB892 100%)'
    : isSoc
      ? 'linear-gradient(90deg, #5EA87B 0%, #5EA87B 58%, #D97E4A 58%, #D97E4A 100%)'
      : 'linear-gradient(90deg, #5B9BD5 0%, #5B9BD5 58%, #E06658 58%, #E06658 100%)';

  return (
    <div
      className="intelligence-trait-legend"
      role="region"
      aria-label={title}
    >
      <div className="intelligence-trait-legend-header">
        <span className="intelligence-trait-legend-title">{title}</span>
        <span className="intelligence-trait-legend-multi">
          <span
            className="intelligence-trait-legend-split-swatch"
            style={{ backgroundImage: splitGradient }}
            aria-hidden="true"
          />
          <span>{multiNote}</span>
        </span>
      </div>
      <ul className="intelligence-trait-legend-list">
        {items.map((item) => (
          <li
            key={item.key}
            className="intelligence-trait-legend-item"
            title={item.description}
          >
            <span
              className="intelligence-trait-legend-swatch"
              style={{ backgroundColor: item.hue }}
              aria-hidden="true"
            />
            <span className="intelligence-trait-legend-label">{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
