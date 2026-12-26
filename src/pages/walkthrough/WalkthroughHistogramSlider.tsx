import { useMemo, useRef } from 'react';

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

function snapToStep(raw: number, min: number, max: number, step: number): number {
  const clamped = Math.max(min, Math.min(max, raw));
  const steps = Math.round((clamped - min) / step);
  return Math.max(min, Math.min(max, +(min + steps * step).toFixed(4)));
}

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
  } = props;
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingThumbRef = useRef<'low' | 'high' | 'single' | null>(null);
  const span = Math.max(0.001, max - min);

  const effectiveLow =
    props.mode === 'range' ? props.lowValue : props.mode === 'min' ? props.value : min;
  const effectiveHigh =
    props.mode === 'range' ? props.highValue : props.mode === 'max' ? props.value : max;

  const { counts, inCounts, maxCount } = useMemo(() => {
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
    };
  }, [values, min, max, span, bins, effectiveLow, effectiveHigh]);

  const leftPct = Math.max(0, Math.min(100, ((effectiveLow - min) / span) * 100));
  const widthPct = Math.max(
    0,
    Math.min(100 - leftPct, ((effectiveHigh - effectiveLow) / span) * 100)
  );
  const lowOnTop = props.mode === 'range' && props.lowValue >= max - span * 0.1;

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

  const valueFromPointer = (clientX: number): number | null => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return null;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return snapToStep(min + ratio * span, min, max, step);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    const snapped = valueFromPointer(e.clientX);
    if (snapped === null) return;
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
    const snapped = valueFromPointer(e.clientX);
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

  return (
    <div
      className={`wt-hist-slider${compact ? ' wt-hist-slider--compact' : ''}`}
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
                {props.lowValue <= min && props.highValue >= max
                  ? 'Any'
                  : `${formatLabel(props.lowValue)} – ${formatLabel(props.highValue)}`}
              </strong>
            </>
          ) : (
            <span>
              {props.labelPrefix}: <strong>{formatLabel(props.value)}</strong>
            </span>
          )}
        </div>
      </div>
      {description && <p className="wt-hist-desc">{description}</p>}

      <div className="wt-hist-chart" aria-hidden="true">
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
              onChange={(e) => props.onLowChange(Math.min(Number(e.target.value), props.highValue))}
              aria-label={`${ariaLabel} minimum`}
            />
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={props.highValue}
              style={{ zIndex: lowOnTop ? 2 : 3 }}
              onChange={(e) => props.onHighChange(Math.max(Number(e.target.value), props.lowValue))}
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
            onChange={(e) => props.onChange(Number(e.target.value))}
            aria-label={ariaLabel}
          />
        )}
      </div>

      {presets && presets.length > 0 && (
        <div className="wt-preset-row">
          {presets.map((preset) => {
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
                  if (props.mode === 'range') {
                    if (preset.low != null) props.onLowChange(preset.low);
                    if (preset.high != null) props.onHighChange(preset.high);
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
