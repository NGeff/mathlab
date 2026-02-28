export default function Logo({ className = 'h-8 w-8' }) {
  return (
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="primary" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0EA5E9;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#3B82F6;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1D4ED8;stop-opacity:1" />
    </linearGradient>
    
    <linearGradient id="secondary" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#06B6D4;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#0284C7;stop-opacity:1" />
    </linearGradient>
    
    <linearGradient id="accent" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#60A5FA;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#2563EB;stop-opacity:1" />
    </linearGradient>
    
    <filter id="glow">
      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    
    <filter id="shadow">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.3"/>
    </filter>
  </defs>
  
  <circle cx="100" cy="100" r="95" fill="url(#primary)" opacity="0.05"/>
  <circle cx="100" cy="100" r="75" fill="url(#secondary)" opacity="0.08"/>
  
  <g transform="translate(100, 100)" filter="url(#glow)">
    <ellipse cx="0" cy="0" rx="55" ry="20" fill="none" stroke="url(#primary)" stroke-width="2" opacity="0.4" transform="rotate(-30)"/>
    <ellipse cx="0" cy="0" rx="55" ry="20" fill="none" stroke="url(#secondary)" stroke-width="2" opacity="0.4" transform="rotate(30)"/>
    <ellipse cx="0" cy="0" rx="55" ry="20" fill="none" stroke="url(#accent)" stroke-width="2" opacity="0.4" transform="rotate(90)"/>
    
    <g transform="translate(0, -5)">
      <path d="M -12 -20 L -12 -15 L -8 -15 L -8 -10 L -15 10 Q -16 14 -15 18 L -15 22 Q -15 25 -10 25 L 10 25 Q 15 25 15 22 L 15 18 Q 16 14 15 10 L 8 -10 L 8 -15 L 12 -15 L 12 -20 Z" 
            fill="url(#primary)" 
            opacity="0.9"
            filter="url(#shadow)"/>
      
      <path d="M -12 5 L -14 15 Q -14 18 -12 20 L -10 22 L 10 22 L 12 20 Q 14 18 14 15 L 12 5 Z" 
            fill="url(#accent)" 
            opacity="0.7"/>
      
      <ellipse cx="-6" cy="12" rx="3" ry="6" fill="white" opacity="0.4"/>
      <rect x="6" y="8" width="2" height="10" rx="1" fill="white" opacity="0.3"/>
    </g>
    
    <circle cx="-45" cy="-15" r="5" fill="url(#primary)" filter="url(#glow)">
      <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="50" cy="5" r="4.5" fill="url(#secondary)" filter="url(#glow)">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="2.5s" repeatCount="indefinite"/>
    </circle>
    <circle cx="5" cy="52" r="5.5" fill="url(#accent)" filter="url(#glow)">
      <animate attributeName="opacity" values="1;0.5;1" dur="1.8s" repeatCount="indefinite"/>
    </circle>
    <circle cx="-30" cy="40" r="4" fill="url(#primary)" filter="url(#glow)">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="2.2s" repeatCount="indefinite"/>
    </circle>
  </g>
  
  <g opacity="0.8" filter="url(#glow)">
    <path d="M 35 45 Q 32 50 32 55 Q 32 75 35 80 Q 37 85 42 85" 
          fill="none" 
          stroke="url(#primary)" 
          stroke-width="3" 
          stroke-linecap="round"/>
    
    <g transform="translate(150, 50)">
      <path d="M 0 8 L 0 25 M 18 8 L 18 25 M -3 8 L 21 8" 
            fill="none" 
            stroke="url(#secondary)" 
            stroke-width="2.5" 
            stroke-linecap="round"/>
      <text x="20" y="6" font-size="10" fill="url(#accent)" font-weight="bold">2</text>
    </g>
    
    <path d="M 40 145 L 55 145 L 45 155 L 55 165 L 40 165" 
          fill="none" 
          stroke="url(#accent)" 
          stroke-width="2.8" 
          stroke-linecap="round" 
          stroke-linejoin="round"/>
    
    <path d="M 150 140 L 153 148 L 158 135 L 175 135" 
          fill="none" 
          stroke="url(#primary)" 
          stroke-width="2.5" 
          stroke-linecap="round" 
          stroke-linejoin="round"/>
  </g>
  
  <g opacity="0.6">
    <polygon points="165,90 172,95 172,105 165,110 158,105 158,95" 
             fill="none" 
             stroke="url(#secondary)" 
             stroke-width="2">
      <animateTransform attributeName="transform" type="rotate" from="0 165 100" to="360 165 100" dur="20s" repeatCount="indefinite"/>
    </polygon>
    
    <rect x="28" y="115" width="12" height="12" 
          fill="none" 
          stroke="url(#accent)" 
          stroke-width="2" 
          rx="1">
      <animateTransform attributeName="transform" type="rotate" from="0 34 121" to="-360 34 121" dur="15s" repeatCount="indefinite"/>
    </rect>
  </g>
  
  <path d="M 20 165 Q 50 145 80 155 T 140 150 T 180 160" 
        fill="none" 
        stroke="url(#primary)" 
        stroke-width="2" 
        stroke-dasharray="3,3" 
        opacity="0.4">
    <animate attributeName="stroke-dashoffset" from="0" to="12" dur="3s" repeatCount="indefinite"/>
  </path>
</svg>
  );
}