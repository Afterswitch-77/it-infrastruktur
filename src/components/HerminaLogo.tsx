import React from 'react';

interface HerminaLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export const HerminaLogo: React.FC<HerminaLogoProps> = ({ className = 'w-10 h-10', size = 120, showText = true }) => {
  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 300 320"
        className="w-full h-full drop-shadow-md"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Arc Gradients */}
          <linearGradient id="herminaTopArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e53935" />
            <stop offset="30%" stopColor="#f57c00" />
            <stop offset="80%" stopColor="#fbc02d" />
            <stop offset="100%" stopColor="#ffeb3b" />
          </linearGradient>

          <linearGradient id="herminaBottomArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbc02d" />
            <stop offset="40%" stopColor="#f57c00" />
            <stop offset="90%" stopColor="#d32f2f" />
          </linearGradient>

          {/* Curved Text Path for HERMINA */}
          <path
            id="herminaTopTextArc"
            d="M 50,110 A 115,115 0 0,1 250,110"
            fill="none"
          />
        </defs>

        {/* 1. ARCHED TOP TEXT: HERMINA */}
        {showText && (
          <text fill="#2e7d32" fontSize="32" fontWeight="900" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="4">
            <textPath href="#herminaTopTextArc" startOffset="50%" textAnchor="middle">
              HERMINA
            </textPath>
          </text>
        )}

        {/* 2. GREEN CROSS BODY */}
        <g transform="translate(150, 180)">
          {/* Vertical Arm */}
          <rect x="-35" y="-75" width="70" height="150" rx="3" fill="#2e7d32" stroke="#1b5e20" strokeWidth="2" />
          {/* Horizontal Arm */}
          <rect x="-75" y="-35" width="150" height="70" rx="3" fill="#2e7d32" stroke="#1b5e20" strokeWidth="2" />
          {/* Inner shadow overlay */}
          <rect x="-33" y="-73" width="66" height="146" rx="2" fill="#388e3c" opacity="0.4" />

          {/* 3. CENTER GOLDEN "H" */}
          <g transform="translate(0, 0)">
            {/* Outer H frame background */}
            <path
              d="M-22,-28 L-12,-28 L-12,-6 L12,-6 L12,-28 L22,-28 L22,28 L12,28 L12,6 L-12,6 L-12,28 L-22,28 Z"
              fill="#fbc02d"
              stroke="#f57f17"
              strokeWidth="2.5"
            />
            {/* Inner bevel layer */}
            <path
              d="M-18,-24 L-15,-24 L-15,-2 L15,-2 L15,-24 L18,-24 L18,24 L15,24 L15,2 L-15,2 L-15,24 L-18,24 Z"
              fill="#fff59d"
              opacity="0.8"
            />
          </g>

          {/* 4. SWOOPING TOP ARC */}
          <path
            d="M -100,-25 Q -10,-85 85,-25 Q 60,-50 -20,-60 Z"
            fill="url(#herminaTopArcGrad)"
            stroke="#e65100"
            strokeWidth="0.8"
          />

          {/* 5. SWOOPING BOTTOM ARC */}
          <path
            d="M 100,25 Q 10,85 -85,25 Q -60,50 20,60 Z"
            fill="url(#herminaBottomArcGrad)"
            stroke="#bf360c"
            strokeWidth="0.8"
          />
        </g>

        {/* 6. BOTTOM TEXT: KENDARI */}
        {showText && (
          <text
            x="150"
            y="292"
            fill="#2e7d32"
            fontSize="26"
            fontWeight="900"
            fontFamily="Arial, Helvetica, sans-serif"
            letterSpacing="6"
            textAnchor="middle"
          >
            KENDARI
          </text>
        )}
      </svg>
    </div>
  );
};
