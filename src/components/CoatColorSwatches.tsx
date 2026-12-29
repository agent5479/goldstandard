import {
  COAT_COLOR_BY_KEY,
  getBreedTitleParts,
  type CoatColor,
} from '../data/breedIdentity';

interface CoatColorSwatchesProps {
  colors: readonly CoatColor[];
  note?: string;
  maxSwatches?: number;
  showShortLabel?: boolean;
  className?: string;
}

export default function CoatColorSwatches({
  colors,
  note,
  maxSwatches = 5,
  showShortLabel = false,
  className = '',
}: CoatColorSwatchesProps) {
  const visible = colors.slice(0, maxSwatches);
  const extra = colors.length - visible.length;
  const labels = colors
    .map((key) => COAT_COLOR_BY_KEY.get(key)?.label ?? key)
    .join(', ');
  const tooltip = note ? `${note} (${labels})` : labels;
  const primaryShort = colors[0] ? COAT_COLOR_BY_KEY.get(colors[0])?.shortLabel : '';

  return (
    <span
      className={`coat-swatches ${className}`.trim()}
      title={tooltip}
      aria-label={`Coat colours: ${tooltip}`}
    >
      <span className="coat-swatches-dots" aria-hidden="true">
        {visible.map((colorKey) => {
          const meta = COAT_COLOR_BY_KEY.get(colorKey);
          if (!meta) return null;
          return (
            <span
              key={colorKey}
              className="coat-swatch-dot"
              style={{
                background: meta.swatchBackground,
                borderColor: meta.borderColor,
              }}
            />
          );
        })}
        {extra > 0 && <span className="coat-swatch-more">+{extra}</span>}
      </span>
      {showShortLabel && primaryShort && (
        <span className="coat-swatches-text">
          {primaryShort}
          {colors.length > 1 ? ` +${colors.length - 1}` : ''}
        </span>
      )}
    </span>
  );
}

export function BreedTitleWithAliases({
  breedName,
  className = '',
}: {
  breedName: string;
  className?: string;
}) {
  const { primaryName, bracketSummary } = getBreedTitleParts(breedName);
  return (
    <span className={`breed-title-wrap ${className}`.trim()}>
      <span className="breed-title-primary">{primaryName}</span>
      {bracketSummary && (
        <span className="breed-title-aliases"> ({bracketSummary})</span>
      )}
    </span>
  );
}
