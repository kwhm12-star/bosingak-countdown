export default function BosingakBell({ strikeKey, isSwinging, isFlashOn, ripples, onStrike }) {
  return (
    <div className="bell-stage">
      <div className="ripples-layer" aria-hidden="true">
        {ripples.map((id) => (
          <div key={id}>
            <span className="ripple-ring" />
            <span className="ripple-ring delayed-1" />
            <span className="ripple-ring delayed-2" />
            <span className="impact-flash" />
          </div>
        ))}
      </div>

      <button
        type="button"
        className="bell-button"
        title="클릭해서 제야의 종 타종하기"
        onClick={onStrike}
      >
        <svg viewBox="0 0 400 280" className="bell-svg" aria-label="보신각 범종">
          <defs>
            <linearGradient id="bronzeBody" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3a2f22" />
              <stop offset="18%" stopColor="#6b5637" />
              <stop offset="36%" stopColor="#b48f52" />
              <stop offset="48%" stopColor="#dfbd76" />
              <stop offset="62%" stopColor="#8c6f41" />
              <stop offset="82%" stopColor="#4c3d28" />
              <stop offset="100%" stopColor="#2c2419" />
            </linearGradient>
            <linearGradient id="bronzeRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4a3921" />
              <stop offset="40%" stopColor="#d8b263" />
              <stop offset="55%" stopColor="#f3d893" />
              <stop offset="85%" stopColor="#5d4628" />
              <stop offset="100%" stopColor="#2b2115" />
            </linearGradient>
            <linearGradient id="woodStriker" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8b5d3b" />
              <stop offset="50%" stopColor="#664026" />
              <stop offset="100%" stopColor="#3d2415" />
            </linearGradient>
            <radialGradient id="lotusGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f5d487" />
              <stop offset="55%" stopColor="#9e783f" />
              <stop offset="100%" stopColor="#4b381f" />
            </radialGradient>
            <radialGradient id="aura" cx="50%" cy="55%" r="50%">
              <stop offset="0%" stopColor="#f5be59" stopOpacity="0.22" />
              <stop offset="65%" stopColor="#d99a3b" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse cx="174" cy="158" rx="135" ry="118" fill="url(#aura)" />

          <g transform="translate(-26, 0)">
            <g className={isSwinging ? 'bell-pivot bell-swing' : 'bell-pivot'} key={`bell-${isSwinging ? strikeKey : 0}`}>
              <rect x="192" y="2" width="16" height="32" rx="4" fill="#3a2f22" stroke="#9f7d46" strokeWidth="1" />
              <rect x="176" y="20" width="12" height="30" rx="3" fill="url(#bronzeBody)" stroke="#2c2419" strokeWidth="1" />
              <path d="M186,48 C186,28 214,28 214,48 C214,38 205,34 200,34 C195,34 186,38 186,48 Z" fill="url(#bronzeRim)" stroke="#3d2f1a" strokeWidth="1" />
              <circle cx="200" cy="40" r="6" fill="#c79e54" stroke="#4a3820" strokeWidth="1" />
              <ellipse cx="200" cy="54" rx="46" ry="10" fill="url(#bronzeRim)" stroke="#3c2f1d" strokeWidth="1" />

              <path
                d="M154,54 C134,88 122,140 118,196 C117,214 113,228 110,234 Q200,252 290,234 C287,228 283,214 282,196 C278,140 266,88 246,54 Q200,63 154,54 Z"
                fill="url(#bronzeBody)"
                stroke="#2a2117"
                strokeWidth="1.4"
              />
              <path d="M168,62 C154,96 146,144 143,204 C143,214 141,222 139,227" fill="none" stroke="rgba(255,235,180,0.22)" strokeWidth="8" strokeLinecap="round" />
              <path d="M148,70 Q200,80 252,70" fill="none" stroke="#e4c37b" strokeWidth="2.5" strokeOpacity="0.72" />
              <path d="M146,76 Q200,86 254,76" fill="none" stroke="#3b2e1b" strokeWidth="1.5" strokeOpacity="0.65" />

              <g opacity="0.72">
                {[148, 220].map((boxX) => (
                  <g key={boxX}>
                    <rect x={boxX} y="86" width="32" height="30" rx="2" fill="none" stroke="#d5af63" strokeWidth="1.2" />
                    {[0, 1, 2].map((row) =>
                      [0, 1, 2].map((col) => (
                        <circle key={`${row}-${col}`} cx={boxX + 8 + col * 8} cy={94 + row * 7} r="2.2" fill="#e6c47a" />
                      ))
                    )}
                  </g>
                ))}
              </g>

              <text x="200" y="138" textAnchor="middle" fill="#e9cb87" fillOpacity="0.65" fontSize="13" letterSpacing="4" fontFamily="serif">
                普信閣
              </text>

              <g transform="translate(200, 184)">
                <circle cx="0" cy="0" r="20" fill="url(#lotusGlow)" stroke="#f0cd82" strokeWidth="1.4" />
                <circle cx="0" cy="0" r="13" fill="none" stroke="#47331a" strokeWidth="1.2" strokeDasharray="3 3" />
                <circle cx="0" cy="0" r="6.5" fill="#dfbb70" stroke="#5b4322" strokeWidth="1" />
              </g>

              <g transform="translate(280, 184)">
                <ellipse cx="0" cy="0" rx="5" ry="15" fill="url(#lotusGlow)" stroke="#f0cd82" strokeWidth="1" />
                <circle cx="0" cy="0" r="22" fill="#fff0b8" opacity={isFlashOn ? 0.85 : 0} filter="url(#softGlow)" style={{ transition: 'opacity 0.25s ease' }} />
              </g>

              <path d="M119,212 Q200,226 281,212" fill="none" stroke="#dfbc72" strokeWidth="2.4" strokeOpacity="0.65" />
              <path d="M116,220 Q200,235 284,220" fill="none" stroke="#3a2d1b" strokeWidth="1.8" strokeOpacity="0.72" />
              <path d="M110,234 Q200,252 290,234" fill="none" stroke="url(#bronzeRim)" strokeWidth="6" strokeLinecap="round" />
              <path d="M116,236 Q200,254 284,236 Q200,245 116,236 Z" fill="#17120c" opacity="0.9" />
            </g>
          </g>

          <g key={`striker-${strikeKey}`} className={strikeKey > 0 ? 'striker-pivot striker-hit' : 'striker-pivot'}>
            <line x1="312" y1="0" x2="312" y2="177" stroke="#9e8768" strokeWidth="1.8" strokeOpacity="0.8" />
            <line x1="364" y1="0" x2="364" y2="177" stroke="#9e8768" strokeWidth="1.8" strokeOpacity="0.8" />
            <rect x="284" y="173" width="108" height="22" rx="10" fill="url(#woodStriker)" stroke="#2b190d" strokeWidth="1.2" />
            <rect x="278" y="175" width="13" height="18" rx="5" fill="url(#bronzeRim)" stroke="#3d2f1a" strokeWidth="1" />
            <rect x="307" y="172" width="10" height="24" rx="2" fill="#c4a77a" stroke="#5b4528" strokeWidth="0.8" />
            <rect x="359" y="172" width="10" height="24" rx="2" fill="#c4a77a" stroke="#5b4528" strokeWidth="0.8" />
          </g>

          <text x="200" y="272" textAnchor="middle" fill="#cbd5e1" fillOpacity="0.62" fontSize="12">
            종을 클릭하면 직접 타종할 수 있습니다
          </text>
        </svg>
      </button>
    </div>
  );
}
