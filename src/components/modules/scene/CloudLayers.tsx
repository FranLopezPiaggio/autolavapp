export function CloudLayers() {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className="cloud-intro__layers"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cloud-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07090D" />
          <stop offset="60%" stopColor="#141416" />
          <stop offset="100%" stopColor="#0A0A0A" />
        </linearGradient>
        <filter id="cloud-turbulence" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="24" />
        </filter>
        <filter id="cloud-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <radialGradient id="cloud-glow">
          <stop offset="0%" stopColor="#EE1C25" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#EE1C25" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1440" height="900" fill="url(#cloud-sky)" />
      <ellipse cx="720" cy="560" rx="620" ry="360" fill="url(#cloud-glow)" />

      <g className="cloud-layer cloud-layer--left">
        <g filter="url(#cloud-turbulence)">
          <g filter="url(#cloud-soft)" fill="#E4E4E7" opacity="0.24">
            <ellipse cx="240" cy="260" rx="420" ry="180" />
            <ellipse cx="120" cy="540" rx="360" ry="210" />
            <ellipse cx="420" cy="730" rx="380" ry="160" />
          </g>
        </g>
      </g>

      <g className="cloud-layer cloud-layer--right">
        <g filter="url(#cloud-turbulence)">
          <g filter="url(#cloud-soft)" fill="#D4D4D8" opacity="0.22">
            <ellipse cx="1200" cy="220" rx="400" ry="170" />
            <ellipse cx="1320" cy="520" rx="380" ry="200" />
            <ellipse cx="1040" cy="760" rx="360" ry="150" />
          </g>
        </g>
      </g>

      <g className="cloud-layer cloud-layer--center">
        <g filter="url(#cloud-soft)" fill="#A1A1AA" opacity="0.12">
          <ellipse cx="720" cy="820" rx="540" ry="140" />
        </g>
      </g>
    </svg>
  );
}
