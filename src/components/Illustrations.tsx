'use client';

import React from 'react';

export const FindJobsIllustration: React.FC = () => (
  <svg viewBox="0 0 280 132" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="132" fill="#E6DEFB" />
    {/* Soft white analytics card */}
    <rect x="64" y="16" width="152" height="100" rx="14" fill="#FFFFFF" />
    {/* Bar chart */}
    <rect x="92" y="64" width="16" height="32" rx="4" fill="#532BE2" />
    <rect x="116" y="48" width="16" height="48" rx="4" fill="#8B6CE8" />
    <rect x="140" y="68" width="16" height="28" rx="4" fill="#5DA3EA" />
    <rect x="164" y="34" width="16" height="62" rx="4" fill="#F6B519" />
    {/* Gold Rupee Coin */}
    <circle cx="212" cy="96" r="22" fill="#F6B519" />
    <circle cx="212" cy="96" r="18" fill="#F8C23A" />
    <text
      x="212"
      y="104"
      textAnchor="middle"
      fill="#170D45"
      fontSize="22"
      fontWeight="800"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      ₹
    </text>
  </svg>
);

export const DiscoverProfessionalsIllustration: React.FC = () => (
  <svg viewBox="0 0 280 132" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="132" fill="#F8E7BE" />
    {/* Hair back */}
    <path d="M97 58C97 26 116 14 140 14C164 14 183 26 183 58V92H97V58Z" fill="#23124E" />
    {/* Teal blazer shoulders */}
    <path d="M72 132C72 106 96 92 140 92C184 92 208 106 208 132H72Z" fill="#0E8875" />
    {/* Collar V-neck */}
    <path d="M123 92L140 116L157 92H123Z" fill="#FFFFFF" />
    <path d="M130 92L140 107L150 92H130Z" fill="#C9A077" />
    {/* Neck */}
    <rect x="131" y="79" width="18" height="18" rx="8" fill="#C99268" />
    {/* Ears */}
    <circle cx="111" cy="59" r="6" fill="#C99268" />
    <circle cx="169" cy="59" r="6" fill="#C99268" />
    {/* Face */}
    <rect x="113" y="29" width="54" height="58" rx="27" fill="#D59D73" />
    {/* Hair swoop */}
    <path d="M111 47C115 27 131 20 147 21C162 22 170 33 171 48C160 40 151 34 141 32C130 39 120 44 111 47Z" fill="#23124E" />
    {/* Eyes & smile */}
    <circle cx="128" cy="55" r="2.7" fill="#170D45" />
    <circle cx="152" cy="55" r="2.7" fill="#170D45" />
    <path d="M133 69C136.5 73 143.5 73 147 69" stroke="#5A281A" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const ExploreCompaniesIllustration: React.FC = () => (
  <svg viewBox="0 0 280 132" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="132" fill="#C9ECE3" />
    {/* Ground diamond shadow */}
    <path d="M140 124L84 96L140 68L196 96L140 124Z" fill="#B2DFD4" />
    {/* Building top roof */}
    <path d="M140 14L176 32L140 50L104 32L140 14Z" fill="#46B8A6" />
    {/* Left shaded wall */}
    <path d="M104 32L140 50V110L104 92V32Z" fill="#138471" />
    {/* Right brighter wall */}
    <path d="M176 32L140 50V110L176 92V32Z" fill="#0B6153" />
    {/* Left face windows (4 rows x 2) */}
    <g fill="#B3F0E3">
      <polygon points="111,42 118,45.5 118,52 111,48.5" />
      <polygon points="124,48.5 131,52 131,58.5 124,55" />
      <polygon points="111,56 118,59.5 118,66 111,62.5" />
      <polygon points="124,62.5 131,66 131,72.5 124,69" />
      <polygon points="111,70 118,73.5 118,80 111,76.5" />
      <polygon points="124,76.5 131,80 131,86.5 124,83" />
    </g>
    {/* Right face windows */}
    <g fill="#6AD2C1">
      <polygon points="149,52 156,48.5 156,55 149,58.5" />
      <polygon points="162,45.5 169,42 169,48.5 162,52" />
      <polygon points="149,66 156,62.5 156,69 149,72.5" />
      <polygon points="162,59.5 169,56 169,62.5 162,66" />
      <polygon points="149,80 156,76.5 156,83 149,86.5" />
      <polygon points="162,73.5 169,70 169,76.5 162,80" />
    </g>
    {/* Little trees */}
    <circle cx="96" cy="94" r="6" fill="#0B6153" />
    <circle cx="88" cy="100" r="4.5" fill="#138471" />
    <circle cx="186" cy="98" r="5" fill="#0B6153" />
  </svg>
);

export const CompanyLayersIllustration: React.FC<{ activeFloor?: number; priceLabel?: string }> = ({
  activeFloor = -1,
  priceLabel = '₹25 lakh',
}) => (
  <svg viewBox="0 0 360 360" className="w-full max-w-[330px] mx-auto h-auto" fill="none" aria-hidden="true">
    {/* Isometric base shadow */}
    <path d="M180 342L52 278L180 214L308 278L180 342Z" fill="#DFD8FA" />
    {/* Floor 4 (Bottom - Teal Registration) */}
    <g opacity={activeFloor === -1 || activeFloor === 3 ? 1 : 0.65}>
      <path d="M180 218L266 261L180 304L94 261L180 218Z" fill="#32B9A2" />
      <path d="M94 261L180 304V328L94 285V261Z" fill="#138A76" />
      <path d="M266 261L180 304V328L266 285V261Z" fill="#0B6858" />
      {/* Small windows */}
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`t-${i}`}>
          <rect
            x={108 + i * 17}
            y={271 + i * 8.5}
            width="7"
            height="11"
            rx="1"
            transform={`skewY(26)`}
            fill="#A6EDE0"
          />
          <polygon
            points={`${194 + i * 16},${301 - i * 8} ${202 + i * 16},${297 - i * 8} ${202 + i * 16},${308 - i * 8} ${194 + i * 16},${312 - i * 8}`}
            fill="#7CE0CF"
          />
        </React.Fragment>
      ))}
      {/* Simpler crisp left windows on Floor 4 */}
      {[0, 1, 2, 3].map((i) => (
        <polygon
          key={`tl-${i}`}
          points={`${106 + i * 17},${272 + i * 8.5} ${114 + i * 17},${276 + i * 8.5} ${114 + i * 17},${287 + i * 8.5} ${106 + i * 17},${283 + i * 8.5}`}
          fill="#B6F3E8"
        />
      ))}
    </g>

    {/* Floor 3 (Blue Documents + Padlock) */}
    <g opacity={activeFloor === -1 || activeFloor === 2 ? 1 : 0.65}>
      <path d="M180 164L266 207L180 250L94 207L180 164Z" fill="#6BB1F4" />
      <path d="M94 207L180 250V274L94 231V207Z" fill="#3B82D6" />
      <path d="M266 207L180 250V274L266 231V207Z" fill="#2364B5" />
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`b-${i}`}>
          <polygon
            points={`${106 + i * 17},${218 + i * 8.5} ${114 + i * 17},${222 + i * 8.5} ${114 + i * 17},${233 + i * 8.5} ${106 + i * 17},${229 + i * 8.5}`}
            fill="#CAE4FC"
          />
          <polygon
            points={`${194 + i * 16},${247 - i * 8} ${202 + i * 16},${243 - i * 8} ${202 + i * 16},${254 - i * 8} ${194 + i * 16},${258 - i * 8}`}
            fill="#9ECEFA"
          />
        </React.Fragment>
      ))}
      {/* Gold Padlock */}
      <path d="M172 222V216C172 211.5 175.5 208 180 208C184.5 208 188 211.5 188 216V222" stroke="#F6B519" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="169" y="220" width="22" height="17" rx="4" fill="#F6B519" />
      <circle cx="180" cy="228" r="2.2" fill="#170D45" />
    </g>

    {/* Floor 2 (Light Violet ROC filings) */}
    <g opacity={activeFloor === -1 || activeFloor === 1 ? 1 : 0.65}>
      <path d="M180 110L266 153L180 196L94 153L180 110Z" fill="#B19DF5" />
      <path d="M94 153L180 196V220L94 177V153Z" fill="#7D5FE6" />
      <path d="M266 153L180 196V220L266 177V153Z" fill="#5D3FD0" />
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`lv-${i}`}>
          <polygon
            points={`${106 + i * 17},${164 + i * 8.5} ${114 + i * 17},${168 + i * 8.5} ${114 + i * 17},${179 + i * 8.5} ${106 + i * 17},${175 + i * 8.5}`}
            fill="#E5DEFD"
          />
          <polygon
            points={`${194 + i * 16},${193 - i * 8} ${202 + i * 16},${189 - i * 8} ${202 + i * 16},${200 - i * 8} ${194 + i * 16},${204 - i * 8}`}
            fill="#CEC1FA"
          />
        </React.Fragment>
      ))}
    </g>

    {/* Floor 1 (Top - Royal Violet Price) */}
    <g opacity={activeFloor === -1 || activeFloor === 0 ? 1 : 0.65}>
      <path d="M180 56L266 99L180 142L94 99L180 56Z" fill="#7856F0" />
      <path d="M94 99L180 142V166L94 123V99Z" fill="#532BE2" />
      <path d="M266 99L180 142V166L266 123V99Z" fill="#3D19B8" />
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`rv-${i}`}>
          <polygon
            points={`${106 + i * 17},${110 + i * 8.5} ${114 + i * 17},${114 + i * 8.5} ${114 + i * 17},${125 + i * 8.5} ${106 + i * 17},${121 + i * 8.5}`}
            fill="#C7B9FA"
          />
          <polygon
            points={`${194 + i * 16},${139 - i * 8} ${202 + i * 16},${135 - i * 8} ${202 + i * 16},${146 - i * 8} ${194 + i * 16},${150 - i * 8}`}
            fill="#AE99F6"
          />
        </React.Fragment>
      ))}
    </g>

    {/* Price Flag on Rooftop */}
    <line x1="180" y1="26" x2="180" y2="96" stroke="#170D45" strokeWidth="2.5" strokeLinecap="round" />
    <rect x="180" y="24" width="84" height="28" rx="4" fill="#F6B519" />
    <text
      x="222"
      y="43"
      textAnchor="middle"
      fill="#170D45"
      fontSize="13.5"
      fontWeight="800"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      {priceLabel}
    </text>
  </svg>
);

export const VerifyProfessionalsIllustration: React.FC = () => (
  <svg viewBox="0 0 280 140" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="140" fill="#E6DEFB" />
    <rect x="52" y="22" width="166" height="96" rx="12" fill="#FFFFFF" />
    <rect x="52" y="22" width="166" height="10" rx="4" fill="#532BE2" />
    {/* Avatar square */}
    <rect x="70" y="48" width="44" height="50" rx="8" fill="#EFEAFE" />
    <circle cx="92" cy="64" r="10" fill="#8C593B" />
    <path d="M76 92C76 82 83 78 92 78C101 78 108 82 108 92" fill="#532BE2" />
    {/* Lines */}
    <rect x="128" y="54" width="66" height="8" rx="4" fill="#D5CCE8" />
    <rect x="128" y="70" width="46" height="8" rx="4" fill="#E7E2F4" />
    <rect x="128" y="86" width="54" height="8" rx="4" fill="#E7E2F4" />
    {/* Green Shield */}
    <path d="M214 68L236 77V95C236 109 226.5 120 214 125C201.5 120 192 109 192 95V77L214 68Z" fill="#0E9F6E" stroke="#FFFFFF" strokeWidth="3" />
    <path d="M205 96L211 102L224 89" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const VerifyEmployersIllustration: React.FC = () => (
  <svg viewBox="0 0 280 140" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="140" fill="#D4E4FA" />
    <rect x="52" y="22" width="166" height="96" rx="12" fill="#FFFFFF" />
    <rect x="52" y="22" width="166" height="10" rx="4" fill="#2E74D8" />
    {/* Building icon */}
    <rect x="68" y="42" width="40" height="58" rx="4" fill="#2E74D8" />
    {[0, 1, 2, 3].map((row) => (
      <React.Fragment key={row}>
        <rect x="76" y={50 + row * 12} width="8" height="7" rx="1" fill="#CBE1FE" />
        <rect x="90" y={50 + row * 12} width="8" height="7" rx="1" fill="#CBE1FE" />
      </React.Fragment>
    ))}
    {/* Lines */}
    <rect x="122" y="54" width="72" height="8" rx="4" fill="#C9DAF5" />
    <rect x="122" y="70" width="52" height="8" rx="4" fill="#DCE8FA" />
    <rect x="122" y="86" width="58" height="8" rx="4" fill="#DCE8FA" />
    {/* Green Shield */}
    <path d="M214 68L236 77V95C236 109 226.5 120 214 125C201.5 120 192 109 192 95V77L214 68Z" fill="#0E9F6E" stroke="#FFFFFF" strokeWidth="3" />
    <path d="M205 96L211 102L224 89" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const VerifyCompaniesIllustration: React.FC = () => (
  <svg viewBox="0 0 280 140" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="140" fill="#C9ECE3" />
    <rect x="52" y="22" width="166" height="96" rx="12" fill="#FFFFFF" />
    <rect x="52" y="22" width="166" height="10" rx="4" fill="#0E8875" />
    {/* Green Building icon */}
    <rect x="68" y="42" width="40" height="58" rx="4" fill="#0E8875" />
    {[0, 1, 2, 3].map((row) => (
      <React.Fragment key={row}>
        <rect x="76" y={50 + row * 12} width="8" height="7" rx="1" fill="#BCEFE4" />
        <rect x="90" y={50 + row * 12} width="8" height="7" rx="1" fill="#BCEFE4" />
      </React.Fragment>
    ))}
    {/* Lines */}
    <rect x="122" y="54" width="72" height="8" rx="4" fill="#BDE3DA" />
    <rect x="122" y="70" width="52" height="8" rx="4" fill="#D5EFE9" />
    <rect x="122" y="86" width="58" height="8" rx="4" fill="#D5EFE9" />
    {/* Green Shield */}
    <path d="M214 68L236 77V95C236 109 226.5 120 214 125C201.5 120 192 109 192 95V77L214 68Z" fill="#0E9F6E" stroke="#FFFFFF" strokeWidth="3" />
    <path d="M205 96L211 102L224 89" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
