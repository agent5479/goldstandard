import type { ReactNode } from 'react';
import type { SizeClass } from '../../data/breedSizeGrades';
import type { InstinctSubtype } from '../../data/dogIntelligence';

/**
 * Progressive dog silhouettes on a shared baseline so relative size
 * (toy -> giant) is immediately legible at a glance.
 */
function SizeDogSilhouette({
  scale,
  heavy = false,
  color,
}: {
  scale: number;
  heavy?: boolean;
  color: string;
}) {
  // Anchor transform at bottom-center (12, 20) so every size rests on the same ground line.
  const tx = 12 * (1 - scale);
  const ty = 20 * (1 - scale);

  return (
    <svg
      className="intelligence-filter-badge-icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <line
        x1="2"
        y1="20.5"
        x2="22"
        y2="20.5"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <g transform={`translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale})`}>
        {heavy ? (
          // Broader, deeper-chested silhouette for large / giant breeds
          <path
            d="M4.5 14.5C3.5 13 3 11.2 3.8 10C4.3 11.2 5 12 6 12.2H14.2L16.3 8.4L17.4 6.2L18.8 7.5L21 8.3C21.5 8.5 21.7 9.2 21.4 9.9L20.3 11.1L18.4 11.2L17.5 14.8V20H15.2V15.8H9.2V20H6.9V15.2C5.8 15.1 5 14.9 4.5 14.5Z"
            fill={color}
          />
        ) : (
          // Agile companion / medium silhouette
          <path
            d="M4.5 13.5C3.4 12.3 3.2 10.6 4.1 9.5C4.5 10.6 5.2 11.5 6.4 11.8H14.4L16.4 8.1L17.2 5.6L18.7 7.1L20.8 7.8C21.3 8 21.5 8.7 21.1 9.3L20 10.4L18.2 10.5L17.2 14.2V20H15.2V15.2H9.2V20H7.2V14.5C6.1 14.4 5.2 14.1 4.5 13.5Z"
            fill={color}
          />
        )}
      </g>
    </svg>
  );
}

const SIZE_SCALE: Record<SizeClass, { scale: number; heavy?: boolean }> = {
  toy: { scale: 0.46 },
  small: { scale: 0.6 },
  medium: { scale: 0.76 },
  large: { scale: 0.9, heavy: true },
  giant: { scale: 1.04, heavy: true },
};

export function getSizeFilterIcon(size: SizeClass, color: string): ReactNode {
  const cfg = SIZE_SCALE[size];
  return <SizeDogSilhouette scale={cfg.scale} heavy={cfg.heavy} color={color} />;
}

export function getInstinctFilterIcon(instinct: InstinctSubtype, color: string): ReactNode {
  switch (instinct) {
    case 'herding_eye':
      // Focused eye-lock + gather arc
      return (
        <svg className="intelligence-filter-badge-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M2.5 12C5 7.5 8.3 5.5 12 5.5C15.7 5.5 19 7.5 21.5 12C19 16.5 15.7 18.5 12 18.5C8.3 18.5 5 16.5 2.5 12Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3.2" fill={color} />
          <circle cx="13" cy="11" r="1" fill="#fff" />
        </svg>
      );

    case 'chase':
      // High-speed pursuit / coursing bolt
      return (
        <svg className="intelligence-filter-badge-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 15H12M2 10.5H9M13.5 5.5L21 12L13.5 18.5M21 12H8"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'scent':
      // Nose-led tracking: wavy scent trail
      return (
        <svg className="intelligence-filter-badge-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M7 19C7 16.5 9.5 16 9.5 13.5C9.5 11 7 10.5 7 8C7 6 8.3 4.8 9.5 4"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M14.5 20C14.5 17.5 17 17 17 14.5C17 12 14.5 11.5 14.5 9C14.5 7 15.8 5.8 17 5"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="7" cy="20" r="1.4" fill={color} />
          <circle cx="14.5" cy="20" r="1.4" fill={color} />
        </svg>
      );

    case 'guard':
      // Protective shield
      return (
        <svg className="intelligence-filter-badge-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3L4.5 6.2V11.8C4.5 16.5 7.7 20.1 12 21.5C16.3 20.1 19.5 16.5 19.5 11.8V6.2L12 3Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
            fill={color}
            fillOpacity="0.18"
          />
          <path d="M12 8V15M9.5 11.5H14.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'retrieve':
      // Soft-mouth retrieve / fetch ball + return arc
      return (
        <svg className="intelligence-filter-badge-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 16.5C6.5 9 13 6 18.5 8.5"
            stroke={color}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeDasharray="2.5 2.5"
          />
          <circle cx="17.5" cy="14" r="4.2" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2" />
          <path d="M14.5 12.8C16 14 19 14 20.5 12.8" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'hunt_dig':
      // Earthwork / burrow mound & digging claw
      return (
        <svg className="intelligence-filter-badge-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 19C5 14.5 8.2 12.5 12 12.5C15.8 12.5 19 14.5 21 19H3Z"
            fill={color}
            fillOpacity="0.22"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M9 19V16.2C9 15.1 10.3 14.5 12 14.5C13.7 14.5 15 15.1 15 16.2V19" fill={color} />
          <path d="M8 5L10.5 9.5M12 4V9M16 5L13.5 9.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'sled_endurance':
      // Long-range alpine / spitz endurance peaks
      return (
        <svg className="intelligence-filter-badge-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 18.5L9.2 7.5L13.4 14.2L16.2 10.2L21 18.5H3Z"
            fill={color}
            fillOpacity="0.2"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M7.5 10.5L9.2 11.4L10.9 10.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'companion':
      // People-focused heart
      return (
        <svg className="intelligence-filter-badge-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 20.2C12 20.2 4.2 15 4.2 9.4C4.2 6.8 6.2 4.8 8.7 4.8C10.2 4.8 11.4 5.5 12 6.6C12.6 5.5 13.8 4.8 15.3 4.8C17.8 4.8 19.8 6.8 19.8 9.4C19.8 15 12 20.2 12 20.2Z"
            fill={color}
            fillOpacity="0.24"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

const SPECIALIST_FILTER_SYMBOLS: Record<string, string> = {
  // Agility & movement
  'agil:point_crouch': '🎯',
  'agil:nimble_acrobatic': '🤸',
  'agil:burst_sprint': '⚡',
  'agil:endurance_trot': '🐾',
  'agil:heavy_grounded': '🪨',
  // Maintenance tier
  'workload:high': '🔥',
  'workload:medium': '⚖️',
  'workload:low': '🛋️',
  // Neuroticism / stress
  'neuro:separation': '🚪',
  'neuro:hyper_vigilant': '👀',
  'neuro:handler_sensitive': '🫧',
  'neuro:anxious_attachment': '🫂',
  'neuro:fixation_loop': '🔁',
  'neuro:frenetic_arousal': '🌪️',
  'neuro:frustration_reactive': '😤',
  'neuro:barrier_frustration': '🚧',
  'neuro:territorial_vigilance': '🏡',
  'neuro:noise_reactive': '🔊',
  'neuro:fear_reactive': '🫣',
  // Dog-social friction
  'soc_dog:soft_tolerance': '🕊️',
  'soc_dog:rough_play': '🤼',
  'soc_dog:shoulder_barging': '💥',
  'soc_dog:clumsy_exuberance': '🎈',
  'soc_dog:mounting_humping': '⬆️',
  'soc_dog:eye_lock_stare': '👁️',
  'soc_dog:herding_nip': '🤏',
  'soc_dog:resource_space_guard': '🦴',
  'soc_dog:same_sex_friction': '⚔️',
  // Human-social friction
  'soc_human:soft_handler_openness': '🤝',
  'soc_human:jumping_barging': '🦘',
  'soc_human:demanding_attention': '📢',
  'soc_human:stranger_aloofness': '🧊',
  'soc_human:territorial_barrier': '🚧',
  'soc_human:handling_sensitivity': '✋',
  'soc_human:herding_crowd_control': '🐑',
  // Training currency
  'currency:food': '🍖',
  'currency:access': '🔓',
  'currency:affection': '❤️',
  'currency:play_retrieve': '🎾',
  'currency:job_task': '📋',
  'currency:space_relief': '🌬️',
  // Risk watchouts
  'risk:wandering': '🧭',
  'risk:scavenging': '☠️',
  'risk:wildlife': '🦅',
  'risk:chewing': '🪑',
  'risk:possession': '🦴',
};

export function getSpecialistFilterIcon(filterKey: string): ReactNode {
  const sym = SPECIALIST_FILTER_SYMBOLS[filterKey];
  if (!sym) return undefined;
  return (
    <span className="intelligence-filter-badge-emoji" aria-hidden="true">
      {sym}
    </span>
  );
}
