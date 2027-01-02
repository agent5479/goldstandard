import { useMemo, useRef } from 'react';
import {
  computeZoneAround,
  countValuesInRange,
  describeZoneLabel,
  panZoneTo,
  snapSliderValue,
} from '../../utils/zoneSlider';

export interface SliderPreset {
  label: string;
  sublabel?: string;
  low?: number;
  high?: number;
  value?: number;
}

interface CommonProps {
  values: number[];
  min: number;
  max: number;
  step: number;
  formatLabel: (v: number) => string;
  ariaLabel: string;
  bins?: number;
  presets?: SliderPreset[];
  accentColor?: string;
  compact?: boolean;
  description?: string;
  /** 'zone' enables tap-a-zone (±zoneRadius) and lens panning on the bar chart. */
  interactionMode?: 'zone' | 'dual';
  zoneRadius?: number;
  showCount?: boolean;
  scaleLabels?: [string, string, string];
  showHint?: boolean;
  showQuickZones?: boolean;
  onUserInteract?: () => void;
}

interface RangeProps extends CommonProps {
  mode: 'range';
  lowValue: number;
  highValue: number;
  onLowChange: (v: number) => void;
  onHighChange: (v: number) => void;
  labelPrefix?: string;
}

interface SingleProps extends CommonProps {
  mode: 'min' | 'max';
  value: number;
  onChange: (v: number) => void;
  labelPrefix: string;
}

export type WalkthroughHistogramSliderProps = RangeProps | SingleProps;

const DEFAULT_ZONE_PRESETS: SliderPreset[] = [
  { label: 'Low', sublabel: '1–4.5', low: 1, high: 4.5 },
  { label: 'Moderate', sublabel: '3.5–7.5', low: 3.5, high: 7.5 },
  { label: 'High', sublabel: '6.5–10', low: 6.5, high: 10 },
];

export default function WalkthroughHistogramSlider(props: WalkthroughHistogramSliderProps) {
  const {
    values,
    min,
    max,
    step,
    formatLabel,
    ariaLabel,
    bins = 18,
    presets,
    accentColor = '#2d4a2d',
    compact = false,
    description,
    interactionMode = 'zone',
    zoneRadius = 2.0,
    showCount = true,
    scaleLabels,
    showHint = false,
    showQuickZones = false,
    onUserInteract,
  } = props;

  const trackRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const draggingThumbRef = useRef<'low' | 'high' | 'single' | null>(null);
  const chartDragRef = useRef<'pan' | 'zone' | null>(null);
  const span = Math.max(0.001, max - min);

  const effectiveLow =
    props.mode === 'range' ? props.lowValue : props.mode === 'min' ? props.value : min;
  const effectiveHigh =
    props.mode === 'range' ? props.highValue : props.mode === 'max' ? props.value : max;

  const isNarrowed = props.mode === 'range' && (props.lowValue > min + 1e-6 || props.highValue < max - 1e-6);

  const { counts, inCounts, maxCount, inRangeTotal } = useMemo(() => {
    const arr = new Array<number>(bins).fill(0);
    const activeArr = new Array<number>(bins).fill(0);
    for (const v of values) {
      const clamped = Math.max(min, Math.min(max, v));
      const idx = Math.min(bins - 1, Math.floor(((clamped - min) / span) * bins));
      arr[idx]++;
      if (v >= effectiveLow - 1e-6 && v <= effectiveHigh + 1e-6) {
        activeArr[idx]++;
      }
    }
    return {
      counts: arr,
      inCounts: activeArr,
      maxCount: Math.max(1, ...arr),
      inRangeTotal: countValuesInRange(values, effectiveLow, effectiveHigh),
    };
  }, [values, min, max, span, bins, effectiveLow, effectiveHigh]);

  const leftPct = Math.max(0, Math.min(100, ((effectiveLow - min) / span) * 100));
  const widthPct = Math.max(
    0,
    Math.min(100 - leftPct, ((effectiveHigh - effectiveLow) / span) * 100)
  );
  const lowOnTop = props.mode === 'range' && props.lowValue >= max - span * 0.1;

  const applyRange = (nextLow: number, nextHigh: number) => {
    if (props.mode !== 'range') return;
    props.onLowChange(nextLow);
    props.onHighChange(nextHigh);
  };

  const applySnappedToThumb = (snapped: number, which: 'low' | 'high' | 'single') => {
    if (props.mode === 'range') {
      if (which === 'low') {
        props.onLowChange(Math.min(snapped, props.highValue));
      } else {
        props.onHighChange(Math.max(snapped, props.lowValue));
      }
    } else {
      props.onChange(snapped);
    }
  };

  const valueFromElement = (
    el: HTMLElement | null,
    clientX: number
  ): number | null => {
    const rect = el?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return null;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return snapSliderValue(min + ratio * span, min, max, step);
  };

  const handleChartPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (props.mode !== 'range' || interactionMode !== 'zone') return;
    const snapped = valueFromElement(chartRef.current, e.clientX);
    if (snapped === null) return;
    onUserInteract?.();
    const insideActiveWindow =
      isNarrowed && snapped >= props.lowValue && snapped <= props.highValue;
    if (insideActiveWindow) {
      chartDragRef.current = 'pan';
      const [lo, hi] = panZoneTo(props.lowValue, props.highValue, snapped, min, max, step);
      applyRange(lo, hi);
    } else {
      chartDragRef.current = 'zone';
      const [lo, hi] = computeZoneAround(snapped, zoneRadius, min, max, step);
      applyRange(lo, hi);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleChartPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!chartDragRef.current || props.mode !== 'range') return;
    const snapped = valueFromElement(chartRef.current, e.clientX);
    if (snapped === null) return;
    if (chartDragRef.current === 'pan') {
      const [lo, hi] = panZoneTo(props.lowValue, props.highValue, snapped, min, max, step);
      applyRange(lo, hi);
    } else {
      const [lo, hi] = computeZoneAround(snapped, zoneRadius, min, max, step);
      applyRange(lo, hi);
    }
  };

  const handleChartPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!chartDragRef.current) return;
    chartDragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    const snapped = valueFromElement(trackRef.current, e.clientX);
    if (snapped === null) return;
    onUserInteract?.();

    if (props.mode === 'range' && interactionMode === 'zone' && !isNarrowed) {
      const [lo, hi] = computeZoneAround(snapped, zoneRadius, min, max, step);
      applyRange(lo, hi);
      return;
    }

    let which: 'low' | 'high' | 'single' = 'single';
    if (props.mode === 'range') {
      const distLow = Math.abs(snapped - props.lowValue);
      const distHigh = Math.abs(snapped - props.highValue);
      which = distLow <= distHigh ? 'low' : 'high';
    }
    draggingThumbRef.current = which;
    e.currentTarget.setPointerCapture(e.pointerId);
    applySnappedToThumb(snapped, which);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const which = draggingThumbRef.current;
    if (!which) return;
    const snapped = valueFromElement(trackRef.current, e.clientX);
    if (snapped === null) return;
    applySnappedToThumb(snapped, which);
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingThumbRef.current) return;
    draggingThumbRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const zoneWord =
    props.mode === 'range' ? describeZoneLabel(props.lowValue, props.highValue, min, max) : null;

  const effectivePresets =
    presets && presets.length > 0
      ? presets
      : showQuickZones && props.mode === 'range' && !compact
        ? DEFAULT_ZONE_PRESETS
        : undefined;

  return (
    <div
      className={`wt-hist-slider${compact ? ' wt-hist-slider--compact' : ''}${
        interactionMode === 'zone' ? ' is-zone-mode' : ''
      }`}
      style={
        {
          '--slider-accent': accentColor,
          '--hist-bins': bins,
        } as React.CSSProperties
      }
      aria-label={ariaLabel}
    >
      <div className="wt-hist-head">
        <div className="wt-hist-readout">
          {props.mode === 'range' ? (
            <>
              {props.labelPrefix && <span>{props.labelPrefix}: </span>}
              <strong>
                {!isNarrowed
                  ? 'Any'
                  : interactionMode === 'zone' && zoneWord && zoneWord !== 'Any'
                    ? `${zoneWord} (${formatLabel(props.lowValue)}–${formatLabel(props.highValue)})`
                    : `${formatLabel(props.lowValue)} – ${formatLabel(props.highValue)}`}
              </strong>
            </>
          ) : (
            <span>
              {props.labelPrefix}: <strong>{formatLabel(props.value)}</strong>
            </span>
          )}
        </div>

        <div className="wt-hist-head-right">
          {showCount && (
            <span
              className={`wt-hist-match-pill${inRangeTotal === 0 ? ' is-zero' : ''}`}
              title="Breeds inside this selected range"
            >
              {inRangeTotal === 0
                ? '0 dogs — widen'
                : `${inRangeTotal} ${inRangeTotal === 1 ? 'dog' : 'dogs'}`}
            </span>
          )}
          {props.mode === 'range' && isNarrowed && (
            <button
              type="button"
              className="wt-hist-clear-btn"
              onClick={() => applyRange(min, max)}
              title="Reset this slider back to Any"
            >
              × Any
            </button>
          )}
        </div>
      </div>

      {description && <p className="wt-hist-desc">{description}</p>}

      {showHint && props.mode === 'range' && interactionMode === 'zone' && (
        <p className="wt-hist-zone-hint">
          Each bar shows how many dogs sit there — <strong>tap a spot</strong> to select a zone around it, or drag the edges to fine-tune.
        </p>
      )}

      <div
        ref={chartRef}
        className={`wt-hist-chart${
          props.mode === 'range' && interactionMode === 'zone' ? ' is-interactive' : ''
        }`}
        onPointerDown={handleChartPointerDown}
        onPointerMove={handleChartPointerMove}
        onPointerUp={handleChartPointerUp}
        onPointerCancel={handleChartPointerUp}
        onDoubleClick={() => {
          if (props.mode === 'range' && isNarrowed) applyRange(min, max);
        }}
        title={
          props.mode === 'range' && interactionMode === 'zone'
            ? isNarrowed
              ? 'Tap elsewhere to move your zone, drag inside to slide it, or double-tap to clear'
              : `Tap anywhere on the bars to pick a ±${zoneRadius.toFixed(1)} comfort zone`
            : undefined
        }
      >
        {props.mode === 'range' && interactionMode === 'zone' && isNarrowed && (
          <span
            className="wt-hist-window"
            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
            aria-hidden="true"
          />
        )}
        {counts.map((count, i) => {
          const binMid = min + ((i + 0.5) / bins) * span;
          const inWindow =
            count > 0
              ? inCounts[i] > 0
              : binMid >= effectiveLow - 1e-6 && binMid <= effectiveHigh + 1e-6;
          const heightPct = count === 0 ? 5 : Math.max(14, (count / maxCount) * 100);
          return (
            <span
              key={i}
              className={`wt-hist-bar${inWindow ? ' is-in' : ''}${count === 0 ? ' is-zero' : ''}`}
              style={{ height: `${heightPct}%` }}
              aria-hidden="true"
            />
          );
        })}
      </div>

      <div
        ref={trackRef}
        className="wt-dual-slider-track"
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerUp}
        onPointerCancel={handleTrackPointerUp}
      >
        <div
          className="wt-dual-slider-fill"
          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
        />
        {props.mode === 'range' ? (
          <>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={props.lowValue}
              style={{ zIndex: lowOnTop ? 4 : 2 }}
              onChange={(e) => {
                onUserInteract?.();
                props.onLowChange(Math.min(Number(e.target.value), props.highValue));
              }}
              aria-label={`${ariaLabel} minimum`}
            />
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={props.highValue}
              style={{ zIndex: lowOnTop ? 2 : 3 }}
              onChange={(e) => {
                onUserInteract?.();
                props.onHighChange(Math.max(Number(e.target.value), props.lowValue));
              }}
              aria-label={`${ariaLabel} maximum`}
            />
          </>
        ) : (
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={props.value}
            style={{ zIndex: 3 }}
            onChange={(e) => {
              onUserInteract?.();
              props.onChange(Number(e.target.value));
            }}
            aria-label={ariaLabel}
          />
        )}
      </div>

      {scaleLabels && (
        <div className="wt-hist-scale-labels" aria-hidden="true">
          <span>{scaleLabels[0]}</span>
          <span>{scaleLabels[1]}</span>
          <span>{scaleLabels[2]}</span>
        </div>
      )}

      {effectivePresets && effectivePresets.length > 0 && (
        <div className="wt-preset-row">
          {effectivePresets.map((preset) => {
            const isActive =
              props.mode === 'range'
                ? preset.low === props.lowValue && preset.high === props.highValue
                : preset.value === props.value;
            return (
              <button
                key={preset.label}
                type="button"
                className={`wt-preset-card${isActive ? ' is-active' : ''}`}
                onClick={() => {
                  onUserInteract?.();
                  if (props.mode === 'range') {
                    if (isActive) {
                      applyRange(min, max);
                    } else {
                      if (preset.low != null) props.onLowChange(preset.low);
                      if (preset.high != null) props.onHighChange(preset.high);
                    }
                  } else if (preset.value != null) {
                    props.onChange(preset.value);
                  }
                }}
              >
                <span className="wt-preset-label">{preset.label}</span>
                {preset.sublabel && <span className="wt-preset-sub">{preset.sublabel}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
