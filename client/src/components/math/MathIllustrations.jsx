export function PythagoreanTheorem({ className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="triGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
      </defs>
      <polygon points="20,160 20,60 140,160" fill="url(#triGrad)" opacity="0.2" stroke="url(#triGrad)" strokeWidth="2"/>
      <path d="M20 140 L40 140 L40 160" fill="none" stroke="#64748b" strokeWidth="1.5"/>
      <text x="10" y="115" fontSize="14" fill="#334155" fontWeight="600">a</text>
      <text x="75" y="175" fontSize="14" fill="#334155" fontWeight="600">b</text>
      <text x="85" y="100" fontSize="14" fill="#334155" fontWeight="600">c</text>
      <text x="100" y="40" fontSize="12" fill="#4f46e5" fontWeight="600">a² + b² = c²</text>
      <rect x="145" y="85" width="50" height="50" fill="#10b981" opacity="0.3" stroke="#10b981" strokeWidth="1.5"/>
      <text x="162" y="115" fontSize="10" fill="#047857">c²</text>
    </svg>
  );
}

export function QuadraticGraph({ className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#e2e8f0" strokeWidth="0.5">
        {[40, 60, 80, 100, 120, 140, 160].map(x => (
          <line key={`v${x}`} x1={x} y1="20" x2={x} y2="180" />
        ))}
        {[40, 60, 80, 100, 120, 140, 160].map(y => (
          <line key={`h${y}`} x1="20" y1={y} x2="180" y2={y} />
        ))}
      </g>
      <line x1="20" y1="100" x2="180" y2="100" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#arrow)"/>
      <line x1="100" y1="180" x2="100" y2="20" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#arrow)"/>
      <path d="M 20 180 Q 60 40, 100 20 Q 140 40, 180 180" fill="none" stroke="#9333ea" strokeWidth="2.5"/>
      <circle cx="100" cy="20" r="4" fill="#9333ea"/>
      <text x="175" y="95" fontSize="12" fill="#64748b">x</text>
      <text x="105" y="28" fontSize="12" fill="#64748b">y</text>
      <text x="108" y="18" fontSize="10" fill="#9333ea">vertex</text>
      <text x="125" y="60" fontSize="11" fill="#9333ea" fontWeight="600">y = x²</text>
    </svg>
  );
}

export function CircleGeometry({ className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="circGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="70" fill="url(#circGrad)" opacity="0.1" stroke="url(#circGrad)" strokeWidth="2"/>
      <circle cx="100" cy="100" r="3" fill="#f59e0b"/>
      <line x1="100" y1="100" x2="170" y2="100" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4,2"/>
      <line x1="30" y1="100" x2="170" y2="100" stroke="#ec4899" strokeWidth="1.5"/>
      <text x="130" y="95" fontSize="12" fill="#f59e0b" fontWeight="600">r</text>
      <text x="95" y="120" fontSize="12" fill="#ec4899" fontWeight="600">d</text>
      <text x="20" y="25" fontSize="11" fill="#64748b">Area = πr²</text>
      <text x="20" y="40" fontSize="11" fill="#64748b">C = 2πr</text>
      <text x="165" y="40" fontSize="24" fill="url(#circGrad)" opacity="0.3">π</text>
    </svg>
  );
}

export function FractionVisual({ numerator = 3, denominator = 4, className = '' }) {
  const parts = Array.from({ length: denominator }, (_, i) => i);
  const filled = numerator;
  
  return (
    <svg viewBox="0 0 200 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {parts.map((_, i) => (
        <rect
          key={i}
          x={20 + i * (160 / denominator)}
          y="20"
          width={160 / denominator - 2}
          height="40"
          fill={i < filled ? '#10b981' : '#e2e8f0'}
          stroke="#64748b"
          strokeWidth="1"
          rx="2"
        />
      ))}
      <text x="100" y="85" fontSize="16" fill="#334155" fontWeight="600" textAnchor="middle">
        {numerator}/{denominator}
      </text>
    </svg>
  );
}

export function AngleVisualization({ angle = 45, className = '' }) {
  const radians = (angle * Math.PI) / 180;
  const endX = 100 + 60 * Math.cos(-radians);
  const endY = 100 + 60 * Math.sin(-radians);
  
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="40" y1="100" x2="160" y2="100" stroke="#64748b" strokeWidth="2"/>
      <line x1="100" y1="100" x2={endX} y2={endY} stroke="#4f46e5" strokeWidth="2"/>
      <path
        d={`M 130 100 A 30 30 0 0 0 ${100 + 30 * Math.cos(-radians)} ${100 + 30 * Math.sin(-radians)}`}
        fill="none"
        stroke="#9333ea"
        strokeWidth="2"
      />
      <circle cx="100" cy="100" r="4" fill="#4f46e5"/>
      <text x="140" y="90" fontSize="14" fill="#9333ea" fontWeight="600">{angle}°</text>
    </svg>
  );
}

export function CoordinatePlane({ points = [], className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#f1f5f9" strokeWidth="1">
        {[20, 40, 60, 80, 120, 140, 160, 180].map(x => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="200" />
        ))}
        {[20, 40, 60, 80, 120, 140, 160, 180].map(y => (
          <line key={`h${y}`} x1="0" y1={y} x2="200" y2={y} />
        ))}
      </g>
      <line x1="0" y1="100" x2="200" y2="100" stroke="#334155" strokeWidth="1.5"/>
      <line x1="100" y1="200" x2="100" y2="0" stroke="#334155" strokeWidth="1.5"/>
      <text x="105" y="115" fontSize="10" fill="#64748b">O</text>
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={100 + p.x * 10} cy={100 - p.y * 10} r="4" fill="#ec4899"/>
          <text x={105 + p.x * 10} y={95 - p.y * 10} fontSize="10" fill="#ec4899">
            ({p.x},{p.y})
          </text>
        </g>
      ))}
    </svg>
  );
}