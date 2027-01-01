import { useEffect, useMemo, useState } from 'react';
import type { DogIntelligenceProfile } from '../data/dogIntelligence';
import { compareFinalists, type FinalistMode } from '../utils/compareFinalists';
import BreedPhoto from './BreedPhoto';
import CoatColorSwatches, { BreedTitleWithAliases } from './CoatColorSwatches';

interface FinalistsCompareModalProps {
  finalistA: DogIntelligenceProfile;
  finalistB: DogIntelligenceProfile;
  mode: FinalistMode;
  onClose: () => void;
  onPickWinner: (winner: DogIntelligenceProfile) => void;
}

type Vote = 'a' | 'b';

export default function FinalistsCompareModal({
  finalistA,
  finalistB,
  mode,
  onClose,
  onPickWinner,
}: FinalistsCompareModalProps) {
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const comparison = useMemo(
    () => compareFinalists(finalistA, finalistB, mode, 6),
    [finalistA, finalistB, mode]
  );

  const visibleDiffs = showAll
    ? comparison.allDifferences
    : comparison.topDifferences;

  const { countA, countB } = useMemo(() => {
    let a = 0;
    let b = 0;
    for (const v of Object.values(votes)) {
      if (v === 'a') a++;
      else if (v === 'b') b++;
    }
    return { countA: a, countB: b };
  }, [votes]);

  const leader: 'a' | 'b' | 'tie' | null =
    countA === 0 && countB === 0
      ? null
      : countA > countB
        ? 'a'
        : countB > countA
          ? 'b'
          : 'tie';

  const toggleVote = (diffId: string, side: Vote) => {
    setVotes((prev) => {
      if (prev[diffId] === side) {
        const next = { ...prev };
        delete next[diffId];
        return next;
      }
      return { ...prev, [diffId]: side };
    });
  };

  return (
    <div
      className="wt-modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="finalists-modal-title"
    >
      <button
        type="button"
        className="wt-modal-backdrop"
        aria-label="Close finalists comparison"
        onClick={onClose}
      />
      <div className="wt-modal-card finalists-modal">
        <div className="wt-modal-top">
          <span className="wt-podium-rank">⚔️ 2 Finalists</span>
          <span className="wt-modal-kicker">
            Pick which differences matter most to break the tie
          </span>
          <button
            type="button"
            className="wt-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="wt-modal-scroll finalists-scroll">
          <h2 id="finalists-modal-title" className="finalists-headline">
            {comparison.headline}
          </h2>

          <div className="finalists-duo">
            {(['a', 'b'] as const).map((side) => {
              const p = side === 'a' ? finalistA : finalistB;
              const isLeading = leader === side;
              const votesFor = side === 'a' ? countA : countB;
              return (
                <div
                  key={p.slug}
                  className={`finalists-card${isLeading ? ' is-leading' : ''}`}
                >
                  <BreedPhoto
                    slug={p.slug}
                    breed={p.breed}
                    sizeClass={p.sizeClass}
                    className="finalists-card-photo"
                    priority
                  />
                  <div className="finalists-card-body">
                    <div className="finalists-card-title-row">
                      <strong>
                        <BreedTitleWithAliases breedName={p.breed} />
                      </strong>
                      {isLeading && <span className="finalists-lead-badge">Leading</span>}
                    </div>
                    <div className="finalists-card-meta">
                      <CoatColorSwatches
                        colors={p.coatColors}
                        note={p.coatColorNote}
                        maxSwatches={4}
                      />
                      {votesFor > 0 && (
                        <span className="finalists-vote-count">
                          {votesFor} {votesFor === 1 ? 'pick' : 'picks'}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`btn ${isLeading ? 'btn-primary' : 'btn-secondary'} finalists-pick-btn`}
                      onClick={() => onPickWinner(p)}
                    >
                      {mode === 'human' ? 'Open Spirit Chart ✨' : 'Inspect Report →'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {leader && (
            <div className="finalists-tally" role="status">
              {leader === 'tie' ? (
                <span>
                  Still tied <strong>{countA}–{countB}</strong> — tap one more factor below to decide!
                </span>
              ) : (
                <span>
                  Leaning{' '}
                  <strong>
                    {leader === 'a' ? finalistA.breed : finalistB.breed}
                  </strong>{' '}
                  ({Math.max(countA, countB)}–{Math.min(countA, countB)} on the differences you picked)
                </span>
              )}
              <button
                type="button"
                className="intelligence-clear-btn"
                onClick={() => setVotes({})}
              >
                Clear picks
              </button>
            </div>
          )}

          <div className="finalists-diff-list" aria-label="Key distinguishing factors">
            {visibleDiffs.map((diff) => {
              const selected = votes[diff.id];
              const isNumericBar = diff.group !== 'practical';
              return (
                <div key={diff.id} className="finalists-diff-row">
                  <div className="finalists-diff-head">
                    <span
                      className="finalists-diff-swatch"
                      style={{ background: diff.hue }}
                      aria-hidden="true"
                    />
                    <span className="finalists-diff-label">{diff.label}</span>
                    <span className="finalists-diff-summary">{diff.summary}</span>
                  </div>

                  <div className="finalists-diff-controls">
                    <button
                      type="button"
                      className={`finalists-side-btn${selected === 'a' ? ' is-selected' : ''}${
                        diff.higherSide === 'a' ? ' is-higher' : ''
                      }`}
                      onClick={() => toggleVote(diff.id, 'a')}
                    >
                      <span className="finalists-side-name">{finalistA.breed}</span>
                      <span className="finalists-side-tag" title={`Score: ${diff.aDisplay}`}>
                        {diff.aTag}
                      </span>
                    </button>

                    {isNumericBar && (
                      <div className="finalists-tug" aria-hidden="true">
                        <span className="finalists-tug-half is-left">
                          <i
                            style={{
                              width: `${Math.min(100, diff.aValue * 10)}%`,
                              background: diff.hue,
                            }}
                          />
                        </span>
                        <span className="finalists-tug-half is-right">
                          <i
                            style={{
                              width: `${Math.min(100, diff.bValue * 10)}%`,
                              background: diff.hue,
                            }}
                          />
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      className={`finalists-side-btn is-right${selected === 'b' ? ' is-selected' : ''}${
                        diff.higherSide === 'b' ? ' is-higher' : ''
                      }`}
                      onClick={() => toggleVote(diff.id, 'b')}
                    >
                      <span className="finalists-side-tag" title={`Score: ${diff.bDisplay}`}>
                        {diff.bTag}
                      </span>
                      <span className="finalists-side-name">{finalistB.breed}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {comparison.allDifferences.length > comparison.topDifferences.length && (
            <div style={{ textAlign: 'center', marginTop: '0.4rem' }}>
              <button
                type="button"
                className="intelligence-clear-btn"
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll
                  ? 'Show top 6 differences'
                  : `Show all ${comparison.allDifferences.length} differences`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
