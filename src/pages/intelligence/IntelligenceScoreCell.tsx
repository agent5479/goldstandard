import type { DogIntelligenceProfile, IntelligenceDimension } from '../../data/dogIntelligence';
import { isSegmentedDimension } from '../../data/dogIntelligence';
import IntelligenceBar, {
  getDimensionCellStyle,
  getSegmentCellStyleForDimension,
} from './IntelligenceBar';

interface IntelligenceScoreCellProps {
  profile: DogIntelligenceProfile;
  dimension: IntelligenceDimension;
  className?: string;
}

export default function IntelligenceScoreCell({
  profile,
  dimension,
  className,
}: IntelligenceScoreCellProps) {
  const score = profile.scores[dimension];
  const extraClass = className ? ` ${className}` : '';

  if (dimension === 'inst') {
    return (
      <td
        className={`intelligence-score-cell intelligence-score-cell--segments${extraClass}`}
        style={getSegmentCellStyleForDimension(profile.instinctSegments, dimension)}
      >
        <IntelligenceBar
          mode="segments"
          segments={profile.instinctSegments}
          value={score}
          dimension={dimension}
        />
      </td>
    );
  }

  if (dimension === 'neuro') {
    return (
      <td
        className={`intelligence-score-cell intelligence-score-cell--segments${extraClass}`}
        style={getSegmentCellStyleForDimension(profile.neuroSegments, dimension)}
      >
        <IntelligenceBar
          mode="segments"
          segments={profile.neuroSegments}
          value={score}
          dimension={dimension}
        />
      </td>
    );
  }

  return (
    <td
      className={`intelligence-score-cell${extraClass}`}
      style={getDimensionCellStyle(dimension, score)}
    >
      <IntelligenceBar value={score} dimension={dimension} />
    </td>
  );
}

export function isSegmentedScoreDimension(dimension: IntelligenceDimension): boolean {
  return isSegmentedDimension(dimension);
}
