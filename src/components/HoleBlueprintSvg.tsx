import type { HoleBlueprint } from '../data/content';

export function HoleBlueprintSvg({ variant }: { variant: HoleBlueprint['variant'] }) {
  return (
    <svg
      viewBox="0 0 220 112"
      className="h-auto w-full rounded-xl border border-[#0E3B2C]/15 bg-[#1F6E4A]"
      role="img"
      aria-label={`${variant} top-down mini golf hole layout`}
    >
      <defs>
        <pattern
          id={`turf-stripe-${variant}`}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="8" height="16" fill="#2CA567" fillOpacity="0.22" />
        </pattern>
      </defs>

      {/* Outer timber frame rail */}
      <rect
        x="4"
        y="4"
        width="212"
        height="104"
        rx="10"
        fill="#1F6E4A"
        stroke="#C59B6D"
        strokeWidth="6"
      />
      <rect
        x="8"
        y="8"
        width="204"
        height="96"
        rx="7"
        fill={`url(#turf-stripe-${variant})`}
      />

      {/* Variant geometry */}
      {variant === 'straight' && (
        <>
          <rect x="20" y="34" width="24" height="44" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          <line
            x1="44"
            y1="56"
            x2="174"
            y2="56"
            stroke="#F7F4EC"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeOpacity="0.7"
          />
          <circle cx="32" cy="56" r="4.5" fill="#FFFFFF" />
          <circle cx="184" cy="56" r="9.5" fill="#09291E" stroke="#F7F4EC" strokeWidth="1.5" />
          <circle cx="184" cy="56" r="2.2" fill="#E8A838" />
        </>
      )}

      {variant === 'gate' && (
        <>
          <rect x="18" y="36" width="22" height="40" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          {/* Twin timber blocker gates */}
          <rect x="104" y="9" width="12" height="31" rx="2" fill="#C59B6D" />
          <rect x="104" y="72" width="12" height="31" rx="2" fill="#C59B6D" />
          <path
            d="M35 56 H175"
            stroke="#F7F4EC"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeOpacity="0.7"
          />
          <circle cx="29" cy="56" r="4.5" fill="#FFFFFF" />
          <circle cx="184" cy="56" r="9.5" fill="#09291E" stroke="#F7F4EC" strokeWidth="1.5" />
          <circle cx="184" cy="56" r="2.2" fill="#E8A838" />
        </>
      )}

      {variant === 'ramp' && (
        <>
          <rect x="18" y="36" width="22" height="40" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          {/* Ramp shading */}
          <rect x="78" y="20" width="54" height="72" rx="4" fill="#0E3B2C" fillOpacity="0.28" />
          <line x1="94" y1="22" x2="94" y2="90" stroke="#F7F4EC" strokeWidth="1" strokeOpacity="0.4" />
          <line x1="116" y1="22" x2="116" y2="90" stroke="#F7F4EC" strokeWidth="1" strokeOpacity="0.4" />
          <path d="M100 50 L108 56 L100 62" stroke="#E8A838" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="29" cy="56" r="4.5" fill="#FFFFFF" />
          <circle cx="184" cy="56" r="9.5" fill="#09291E" stroke="#F7F4EC" strokeWidth="1.5" />
          <circle cx="184" cy="56" r="2.2" fill="#E8A838" />
        </>
      )}

      {variant === 'banked-bend' && (
        <>
          <rect x="18" y="60" width="22" height="32" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          {/* Banked curve rail */}
          <path d="M135 8 L212 8 L212 68 Q195 18 135 8 Z" fill="#C59B6D" />
          <path d="M18 8 L108 8 L18 52 Z" fill="#C59B6D" fillOpacity="0.55" />
          <path
            d="M34 76 Q118 72 162 28 L178 46"
            stroke="#F7F4EC"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeOpacity="0.75"
            fill="none"
          />
          <circle cx="29" cy="76" r="4.5" fill="#FFFFFF" />
          <circle cx="182" cy="72" r="9.5" fill="#09291E" stroke="#F7F4EC" strokeWidth="1.5" />
          <circle cx="182" cy="72" r="2.2" fill="#E8A838" />
        </>
      )}

      {variant === 'dogleg-left' && (
        <>
          <rect x="18" y="62" width="22" height="28" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          <path d="M90 103 L212 103 L212 52 L145 52 L90 103 Z" fill="#09291E" fillOpacity="0.32" />
          <path d="M168 8 L212 8 L212 44 Z" fill="#C59B6D" />
          <path
            d="M34 76 L112 72 L152 34 L172 34"
            stroke="#F7F4EC"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeOpacity="0.75"
            fill="none"
          />
          <circle cx="29" cy="76" r="4.5" fill="#FFFFFF" />
          <circle cx="164" cy="34" r="9.5" fill="#09291E" stroke="#F7F4EC" strokeWidth="1.5" />
          <circle cx="164" cy="34" r="2.2" fill="#E8A838" />
        </>
      )}

      {variant === 'split-island' && (
        <>
          <rect x="18" y="38" width="22" height="36" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          {/* Central island obstacle */}
          <rect x="92" y="37" width="42" height="38" rx="8" fill="#C59B6D" />
          <rect x="99" y="44" width="28" height="24" rx="5" fill="#0E3B2C" />
          <path
            d="M34 56 Q68 20 113 20 Q152 20 176 50"
            stroke="#F7F4EC"
            strokeWidth="1.4"
            strokeDasharray="4 5"
            strokeOpacity="0.7"
            fill="none"
          />
          <path
            d="M34 56 Q68 92 113 92 Q152 92 176 62"
            stroke="#E8A838"
            strokeWidth="1.4"
            strokeDasharray="4 5"
            strokeOpacity="0.75"
            fill="none"
          />
          <circle cx="29" cy="56" r="4.5" fill="#FFFFFF" />
          <circle cx="184" cy="56" r="9.5" fill="#09291E" stroke="#F7F4EC" strokeWidth="1.5" />
          <circle cx="184" cy="56" r="2.2" fill="#E8A838" />
        </>
      )}

      {variant === 'chicane' && (
        <>
          <rect x="18" y="38" width="22" height="36" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          <rect x="78" y="9" width="12" height="46" rx="2" fill="#C59B6D" />
          <rect x="130" y="57" width="12" height="46" rx="2" fill="#C59B6D" />
          <path
            d="M34 56 C62 82, 92 84, 108 56 C122 30, 146 30, 174 52"
            stroke="#F7F4EC"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeOpacity="0.75"
            fill="none"
          />
          <circle cx="29" cy="56" r="4.5" fill="#FFFFFF" />
          <circle cx="184" cy="56" r="9.5" fill="#09291E" stroke="#F7F4EC" strokeWidth="1.5" />
          <circle cx="184" cy="56" r="2.2" fill="#E8A838" />
        </>
      )}

      {variant === 'bridge' && (
        <>
          <rect x="18" y="38" width="22" height="36" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          {/* Bridge rails */}
          <rect x="78" y="36" width="66" height="40" rx="3" fill="#0E3B2C" fillOpacity="0.32" />
          <rect x="78" y="34" width="66" height="5" rx="2" fill="#C59B6D" />
          <rect x="78" y="73" width="66" height="5" rx="2" fill="#C59B6D" />
          <path
            d="M34 56 H174"
            stroke="#F7F4EC"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeOpacity="0.75"
          />
          <circle cx="29" cy="56" r="4.5" fill="#FFFFFF" />
          <circle cx="184" cy="56" r="9.5" fill="#09291E" stroke="#F7F4EC" strokeWidth="1.5" />
          <circle cx="184" cy="56" r="2.2" fill="#E8A838" />
        </>
      )}

      {variant === 'dogleg-right' && (
        <>
          <rect x="18" y="20" width="22" height="28" rx="4" fill="#0E3B2C" fillOpacity="0.45" />
          <path d="M168 103 L212 103 L212 66 Z" fill="#C59B6D" />
          <rect x="92" y="9" width="12" height="40" rx="2" fill="#C59B6D" />
          <path
            d="M34 34 L106 72 L172 72"
            stroke="#F7F4EC"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeOpacity="0.75"
            fill="none"
          />
          <circle cx="29" cy="34" r="4.5" fill="#FFFFFF" />
          <circle cx="182" cy="70" r="9.5" fill="#09291E" stroke="#E8A838" strokeWidth="1.8" />
          <circle cx="182" cy="70" r="2.5" fill="#E8A838" />
        </>
      )}
    </svg>
  );
}
