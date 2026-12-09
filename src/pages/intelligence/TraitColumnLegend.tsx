import {
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  NEURO_PATTERN_META,
  SOCIAL_PATTERN_META,
} from '../../data/dogIntelligence';

interface TraitColumnLegendProps {
  dimension: 'inst' | 'neuro' | 'soc_dog' | 'soc_human' | null;
}

export default function TraitColumnLegend({ dimension }: TraitColumnLegendProps) {
  if (!dimension) return null;

  const isInst = dimension === 'inst';
  const isSocDog = dimension === 'soc_dog';
  const isSocHuman = dimension === 'soc_human';
  const items = isInst
    ? INSTINCT_SUBTYPE_META
    : isSocDog
      ? SOCIAL_PATTERN_META
      : isSocHuman
        ? HUMAN_SOCIAL_PATTERN_META
        : NEURO_PATTERN_META;
  const title = isInst
    ? 'Instinct column key'
    : isSocDog
      ? 'Social friction (dogs) column key'
      : isSocHuman
        ? 'Social friction (humans) column key'
        : 'Neuroticism column key';
  const multiNote = isInst
    ? 'Divided tile = multiple instincts (tile area = share, vividness = strength)'
    : isSocDog
      ? 'Divided tile = dominant dog-to-dog friction patterns (10 = high friction, 1 = soft tolerance)'
      : isSocHuman
        ? 'Divided tile = dominant human-directed friction patterns (10 = high friction, 1 = warm tolerance)'
        : 'Divided tile = multiple patterns (tile area = share, vividness = strength)';
  const splitGradient = isInst
    ? 'linear-gradient(90deg, #8BC45A 0%, #8BC45A 58%, #4DB892 58%, #4DB892 100%)'
    : isSocDog
      ? 'linear-gradient(90deg, #5EA87B 0%, #5EA87B 58%, #D97E4A 58%, #D97E4A 100%)'
      : isSocHuman
        ? 'linear-gradient(90deg, #5EA87B 0%, #5EA87B 58%, #6E7F9E 58%, #6E7F9E 100%)'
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
