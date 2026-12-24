'use client';

import React from 'react';

export const CandidateAvatar: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={`${className} rounded-full shrink-0`} fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="#FBE5A2" />
    {/* Purple sweater / shirt shoulders */}
    <path d="M12 61C14 48 22 44 32 44C42 44 50 48 52 61C46.5 63.5 39.5 64 32 64C24.5 64 17.5 63.5 12 61Z" fill="#532BE2" />
    {/* Crisp collar */}
    <path d="M25 44L32 53L39 44H25Z" fill="#FFFFFF" />
    {/* Neck */}
    <rect x="27.5" y="38" width="9" height="8" rx="4" fill="#9D6242" />
    {/* Ears */}
    <circle cx="20.5" cy="29" r="3" fill="#9D6242" />
    <circle cx="43.5" cy="29" r="3" fill="#9D6242" />
    {/* Head */}
    <rect x="21" y="15" width="22" height="25" rx="11" fill="#A96E4C" />
    {/* Neat dark hair */}
    <path d="M21 24C21 16.5 25.5 13 32 13C38.5 13 43 16.5 43 24C40 20 36 19 32 19C28 19 24 20 21 24Z" fill="#170D45" />
    {/* Eyes & gentle smile */}
    <circle cx="27.5" cy="27.5" r="1.4" fill="#170D45" />
    <circle cx="36.5" cy="27.5" r="1.4" fill="#170D45" />
    <path d="M29 34C30.8 35.8 33.2 35.8 35 34" stroke="#170D45" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const FindJobsIllustration: React.FC = () => (
  <svg viewBox="0 0 280 144" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="144" fill="#E5DCFC" />
    {/* Crisp white floating card */}
    <rect x="66" y="18" width="148" height="106" rx="14" fill="#FFFFFF" />
    {/* 4 colorful bars matching reference */}
    <rect x="92" y="66" width="16" height="36" rx="4" fill="#4628D8" />
    <rect x="116" y="54" width="16" height="48" rx="4" fill="#634CE6" />
    <rect x="140" y="38" width="16" height="64" rx="4" fill="#F6B519" />
    <rect x="164" y="62" width="16" height="40" rx="4" fill="#3C99DC" />
    {/* Gold Rupee Coin */}
    <circle cx="212" cy="102" r="23" fill="#F6B519" />
    <circle cx="212" cy="102" r="19" fill="#FAC136" />
    <text
      x="212"
      y="110"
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
  <svg viewBox="0 0 280 144" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="144" fill="#FAE8BF" />
    {/* Rounded dark hair bob silhouette */}
    <ellipse cx="140" cy="60" rx="44" ry="44" fill="#23124E" />
    <rect x="96" y="54" width="88" height="44" rx="14" fill="#23124E" />
    {/* Teal blazer shoulders */}
    <path d="M74 144C74 114 98 98 140 98C182 98 206 114 206 144H74Z" fill="#0B7D72" />
    {/* Crisp white V-collar */}
    <path d="M124 98L140 124L156 98H124Z" fill="#FFFFFF" />
    {/* Neck */}
    <rect x="131" y="84" width="18" height="18" rx="8" fill="#8C5638" />
    {/* Ears */}
    <circle cx="111" cy="62" r="6" fill="#8C5638" />
    <circle cx="169" cy="62" r="6" fill="#8C5638" />
    {/* Warm face */}
    <rect x="113" y="30" width="54" height="60" rx="27" fill="#9D6242" />
    {/* Curved dark hair bangs */}
    <path d="M111 49C116 28 134 22 150 24C164 26 170 36 170 50C158 41 149 36 139 34C129 41 119 46 111 49Z" fill="#23124E" />
    {/* Subtle eyes & friendly bright smile */}
    <circle cx="128" cy="57" r="2.6" fill="#170D45" />
    <circle cx="152" cy="57" r="2.6" fill="#170D45" />
    <path d="M132 71C136 76 144 76 148 71" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

export const ExploreCompaniesIllustration: React.FC = () => (
  <svg viewBox="0 0 280 144" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="144" fill="#CBECE2" />
    {/* Ground diamond shadow */}
    <path d="M140 134L78 103L140 72L202 103L140 134Z" fill="#B2DFD3" />
    {/* Roof */}
    <path d="M140 12L178 31L140 50L102 31L140 12Z" fill="#46B8A6" />
    {/* Left facade */}
    <path d="M102 31L140 50V116L102 97V31Z" fill="#138A76" />
    {/* Right facade */}
    <path d="M178 31L140 50V116L178 97V31Z" fill="#0A5E50" />
    {/* Left windows (4 rows x 2) */}
    <g fill="#B6F2E6">
      {[0, 1, 2, 3].map((row) => (
        <React.Fragment key={`lw-${row}`}>
          <polygon points={`110,${42 + row * 14} 118,${46 + row * 14} 118,${53 + row * 14} 110,${49 + row * 14}`} />
          <polygon points={`124,${49 + row * 14} 132,${53 + row * 14} 132,${60 + row * 14} 124,${56 + row * 14}`} />
        </React.Fragment>
      ))}
    </g>
    {/* Right windows (4 rows x 2) */}
    <g fill="#6CD5C4">
      {[0, 1, 2, 3].map((row) => (
        <React.Fragment key={`rw-${row}`}>
          <polygon points={`148,${53 + row * 14} 156,${49 + row * 14} 156,${56 + row * 14} 148,${60 + row * 14}`} />
          <polygon points={`162,${46 + row * 14} 170,${42 + row * 14} 170,${49 + row * 14} 162,${53 + row * 14}`} />
        </React.Fragment>
      ))}
    </g>
    {/* Foreground shrubs matching reference */}
    <circle cx="96" cy="99" r="5" fill="#0A5E50" />
    <circle cx="88" cy="105" r="4" fill="#138A76" />
    <circle cx="130" cy="117" r="4.5" fill="#0A5E50" />
    <circle cx="188" cy="102" r="4.5" fill="#0A5E50" />
  </svg>
);

export const CompanyLayersIllustration: React.FC<{ activeFloor?: number; priceLabel?: string }> = ({
  activeFloor = -1,
  priceLabel = '₹25 lakh',
}) => (
  <svg viewBox="0 0 360 360" className="w-full max-w-[330px] mx-auto h-auto" fill="none" aria-hidden="true">
    {/* Isometric shadow diamond */}
    <path d="M180 342L52 278L180 214L308 278L180 342Z" fill="#E1DAFA" />

    {/* Floor 4 (Bottom - Teal Registration) */}
    <g opacity={activeFloor === -1 || activeFloor === 3 ? 1 : 0.65}>
      <path d="M180 220L264 262L180 304L96 262L180 220Z" fill="#32B9A2" />
      <path d="M96 262L180 304V328L96 286V262Z" fill="#138A76" />
      <path d="M264 262L180 304V328L264 286V262Z" fill="#0B6858" />
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`f4-${i}`}>
          <polygon
            points={`${108 + i * 16.5},${273 + i * 8.2} ${116 + i * 16.5},${277 + i * 8.2} ${116 + i * 16.5},${288 + i * 8.2} ${108 + i * 16.5},${284 + i * 8.2}`}
            fill="#B6F3E8"
          />
          <polygon
            points={`${192 + i * 16.5},${301 - i * 8.2} ${200 + i * 16.5},${297 - i * 8.2} ${200 + i * 16.5},${308 - i * 8.2} ${192 + i * 16.5},${312 - i * 8.2}`}
            fill="#7CE0CF"
          />
        </React.Fragment>
      ))}
    </g>

    {/* Floor 3 (Sky Blue Documents + Padlock) */}
    <g opacity={activeFloor === -1 || activeFloor === 2 ? 1 : 0.65}>
      <path d="M180 166L264 208L180 250L96 208L180 166Z" fill="#6BB1F4" />
      <path d="M96 208L180 250V274L96 232V208Z" fill="#3B82D6" />
      <path d="M264 208L180 250V274L264 232V208Z" fill="#2364B5" />
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`f3-${i}`}>
          <polygon
            points={`${108 + i * 16.5},${219 + i * 8.2} ${116 + i * 16.5},${223 + i * 8.2} ${116 + i * 16.5},${234 + i * 8.2} ${108 + i * 16.5},${230 + i * 8.2}`}
            fill="#CAE4FC"
          />
          <polygon
            points={`${192 + i * 16.5},${247 - i * 8.2} ${200 + i * 16.5},${243 - i * 8.2} ${200 + i * 16.5},${254 - i * 8.2} ${192 + i * 16.5},${258 - i * 8.2}`}
            fill="#9ECEFA"
          />
        </React.Fragment>
      ))}
      {/* Gold Padlock */}
      <path d="M172 224V218C172 213.5 175.5 210 180 210C184.5 210 188 213.5 188 218V224" stroke="#F6B519" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="169" y="222" width="22" height="17" rx="4" fill="#F6B519" />
      <circle cx="180" cy="230" r="2.2" fill="#170D45" />
    </g>

    {/* Floor 2 (Light Violet ROC filings) */}
    <g opacity={activeFloor === -1 || activeFloor === 1 ? 1 : 0.65}>
      <path d="M180 112L264 154L180 196L96 154L180 112Z" fill="#B19DF5" />
      <path d="M96 154L180 196V220L96 178V154Z" fill="#7D5FE6" />
      <path d="M264 154L180 196V220L264 178V154Z" fill="#5D3FD0" />
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`f2-${i}`}>
          <polygon
            points={`${108 + i * 16.5},${165 + i * 8.2} ${116 + i * 16.5},${169 + i * 8.2} ${116 + i * 16.5},${180 + i * 8.2} ${108 + i * 16.5},${176 + i * 8.2}`}
            fill="#E5DEFD"
          />
          <polygon
            points={`${192 + i * 16.5},${193 - i * 8.2} ${200 + i * 16.5},${189 - i * 8.2} ${200 + i * 16.5},${200 - i * 8.2} ${192 + i * 16.5},${204 - i * 8.2}`}
            fill="#CEC1FA"
          />
        </React.Fragment>
      ))}
    </g>

    {/* Floor 1 (Top - Royal Violet Price) */}
    <g opacity={activeFloor === -1 || activeFloor === 0 ? 1 : 0.65}>
      <path d="M180 58L264 100L180 142L96 100L180 58Z" fill="#7856F0" />
      <path d="M96 100L180 142V166L96 124V100Z" fill="#532BE2" />
      <path d="M264 100L180 142V166L264 124V100Z" fill="#3D19B8" />
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`f1-${i}`}>
          <polygon
            points={`${108 + i * 16.5},${111 + i * 8.2} ${116 + i * 16.5},${115 + i * 8.2} ${116 + i * 16.5},${126 + i * 8.2} ${108 + i * 16.5},${122 + i * 8.2}`}
            fill="#C7B9FA"
          />
          <polygon
            points={`${192 + i * 16.5},${139 - i * 8.2} ${200 + i * 16.5},${135 - i * 8.2} ${200 + i * 16.5},${146 - i * 8.2} ${192 + i * 16.5},${150 - i * 8.2}`}
            fill="#AE99F6"
          />
        </React.Fragment>
      ))}
    </g>

    {/* Rooftop Price Flag */}
    <line x1="180" y1="24" x2="180" y2="96" stroke="#170D45" strokeWidth="2.5" strokeLinecap="round" />
    <rect x="180" y="22" width="84" height="28" rx="4" fill="#F6B519" />
    <text
      x="222"
      y="41"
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
  <svg viewBox="0 0 280 144" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="144" fill="#E5DCFC" />
    <rect x="52" y="24" width="166" height="96" rx="12" fill="#FFFFFF" />
    <rect x="52" y="24" width="166" height="9" rx="3" fill="#532BE2" />
    {/* Portrait with glasses matching reference */}
    <rect x="70" y="48" width="46" height="52" rx="8" fill="#EFEAFE" />
    <path d="M77 98C77 86 84 81 93 81C102 81 109 86 109 98H77Z" fill="#532BE2" />
    <circle cx="93" cy="64" r="10.5" fill="#9D6242" />
    <path d="M83 61C84 54 88 51 93 51C98 51 102 54 103 61C98 58 95 57 93 57C91 57 88 58 83 61Z" fill="#170D45" />
    <rect x="85" y="61.5" width="6.5" height="4.5" rx="1.5" stroke="#170D45" strokeWidth="1.3" fill="#FFFFFF" fillOpacity="0.3" />
    <rect x="94.5" y="61.5" width="6.5" height="4.5" rx="1.5" stroke="#170D45" strokeWidth="1.3" fill="#FFFFFF" fillOpacity="0.3" />
    <line x1="91.5" y1="63.5" x2="94.5" y2="63.5" stroke="#170D45" strokeWidth="1.3" />
    {/* Profile lines */}
    <rect x="130" y="54" width="64" height="8" rx="4" fill="#D5CCE8" />
    <rect x="130" y="70" width="46" height="8" rx="4" fill="#E7E2F4" />
    <rect x="130" y="86" width="54" height="8" rx="4" fill="#E7E2F4" />
    {/* Green Shield */}
    <path d="M214 68L237 77.5V96C237 110 227 121.5 214 126.5C201 121.5 191 110 191 96V77.5L214 68Z" fill="#0E9F6E" stroke="#FFFFFF" strokeWidth="3.5" />
    <path d="M204 97L210.5 103.5L224.5 89.5" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const VerifyEmployersIllustration: React.FC = () => (
  <svg viewBox="0 0 280 144" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="144" fill="#D4E4FA" />
    <rect x="52" y="24" width="166" height="96" rx="12" fill="#FFFFFF" />
    <rect x="52" y="24" width="166" height="9" rx="3" fill="#2E74D8" />
    {/* Isometric-styled Blue Building Icon */}
    <path d="M88 38L108 48V104L88 94V38Z" fill="#1C5BB8" />
    <path d="M68 48L88 38V94L68 104V48Z" fill="#2E74D8" />
    {[0, 1, 2, 3].map((row) => (
      <React.Fragment key={row}>
        <rect x="73" y={53 + row * 11} width="6" height="6" rx="1" fill="#CBE1FE" />
        <rect x="82" y={49 + row * 11} width="5" height="6" rx="1" fill="#CBE1FE" />
        <rect x="94" y={49 + row * 11} width="6" height="6" rx="1" fill="#8CC0FA" />
      </React.Fragment>
    ))}
    {/* Lines */}
    <rect x="122" y="54" width="72" height="8" rx="4" fill="#C9DAF5" />
    <rect x="122" y="70" width="52" height="8" rx="4" fill="#DCE8FA" />
    <rect x="122" y="86" width="58" height="8" rx="4" fill="#DCE8FA" />
    {/* Green Shield */}
    <path d="M214 68L237 77.5V96C237 110 227 121.5 214 126.5C201 121.5 191 110 191 96V77.5L214 68Z" fill="#0E9F6E" stroke="#FFFFFF" strokeWidth="3.5" />
    <path d="M204 97L210.5 103.5L224.5 89.5" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const VerifyCompaniesIllustration: React.FC = () => (
  <svg viewBox="0 0 280 144" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="144" fill="#CBECE2" />
    <rect x="52" y="24" width="166" height="96" rx="12" fill="#FFFFFF" />
    <rect x="52" y="24" width="166" height="9" rx="3" fill="#0E8875" />
    {/* Isometric-styled Green Building Icon */}
    <path d="M88 38L108 48V104L88 94V38Z" fill="#0A6153" />
    <path d="M68 48L88 38V94L68 104V48Z" fill="#138A76" />
    {[0, 1, 2, 3].map((row) => (
      <React.Fragment key={row}>
        <rect x="73" y={53 + row * 11} width="6" height="6" rx="1" fill="#BCEFE4" />
        <rect x="82" y={49 + row * 11} width="5" height="6" rx="1" fill="#BCEFE4" />
        <rect x="94" y={49 + row * 11} width="6" height="6" rx="1" fill="#6CD5C4" />
      </React.Fragment>
    ))}
    {/* Lines */}
    <rect x="122" y="54" width="72" height="8" rx="4" fill="#BDE3DA" />
    <rect x="122" y="70" width="52" height="8" rx="4" fill="#D5EFE9" />
    <rect x="122" y="86" width="58" height="8" rx="4" fill="#D5EFE9" />
    {/* Green Shield */}
    <path d="M214 68L237 77.5V96C237 110 227 121.5 214 126.5C201 121.5 191 110 191 96V77.5L214 68Z" fill="#0E9F6E" stroke="#FFFFFF" strokeWidth="3.5" />
    <path d="M204 97L210.5 103.5L224.5 89.5" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ITBuildingIllustration: React.FC = () => (
  <svg viewBox="0 0 280 156" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="156" fill="#E8E1FC" />
    <path d="M140 144L78 113L140 82L202 113L140 144Z" fill="#F6F3FE" />
    {/* Roof */}
    <path d="M140 18L175 35.5L140 53L105 35.5L140 18Z" fill="#7D5CF2" />
    {/* Left facade */}
    <path d="M105 35.5L140 53V122L105 104.5V35.5Z" fill="#532BE2" />
    {/* Right facade */}
    <path d="M175 35.5L140 53V122L175 104.5V35.5Z" fill="#32149E" />
    {/* Left glowing windows */}
    <g fill="#FDE68A">
      {[0, 1, 2, 3, 4].map((row) => (
        <React.Fragment key={`itl-${row}`}>
          <polygon points={`112,${47 + row * 12} 119,${50.5 + row * 12} 119,${57 + row * 12} 112,${53.5 + row * 12}`} />
          <polygon points={`125,${53.5 + row * 12} 132,${57 + row * 12} 132,${63.5 + row * 12} 125,${60 + row * 12}`} />
        </React.Fragment>
      ))}
    </g>
    {/* Right windows */}
    <g fill="#A894F2">
      {[0, 1, 2, 3, 4].map((row) => (
        <React.Fragment key={`itr-${row}`}>
          <polygon points={`148,${57 + row * 12} 155,${53.5 + row * 12} 155,${60 + row * 12} 148,${63.5 + row * 12}`} />
          <polygon points={`161,${50.5 + row * 12} 168,${47 + row * 12} 168,${53.5 + row * 12} 161,${57 + row * 12}`} />
        </React.Fragment>
      ))}
    </g>
    {/* Little green trees */}
    <circle cx="96" cy="108" r="5.5" fill="#0E9F6E" />
    <circle cx="182" cy="111" r="5" fill="#0E9F6E" />
  </svg>
);

export const PharmaBuildingIllustration: React.FC = () => (
  <svg viewBox="0 0 280 156" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="156" fill="#CBECE2" />
    <path d="M140 144L78 113L140 82L202 113L140 144Z" fill="#EDF9F5" />
    {/* Lower Wing Left */}
    <path d="M140 50L184 72L140 94L96 72L140 50Z" fill="#3CC2AC" />
    <path d="M96 72L140 94V124L96 102V72Z" fill="#138A76" />
    <path d="M184 72L140 94V124L184 102V72Z" fill="#0A5E50" />
    {/* Upper Center Block */}
    <path d="M140 30L166 43L140 56L114 43L140 30Z" fill="#52D5BF" />
    <path d="M114 43L140 56V82L114 69V43Z" fill="#189B84" />
    <path d="M166 43L140 56V82L166 69V43Z" fill="#0E7261" />
    {/* White Medical Cross on Left Upper Facade */}
    <polygon points="122,55 129,58.5 129,63 122,59.5" fill="#FFFFFF" />
    <polygon points="124.2,52 126.8,53.3 126.8,65 124.2,63.7" fill="#FFFFFF" />
    {/* Windows */}
    <g fill="#B6F2E6">
      <polygon points="103,84 111,88 111,96 103,92" />
      <polygon points="118,91.5 126,95.5 126,103.5 118,99.5" />
      <polygon points="149,95.5 157,91.5 157,99.5 149,103.5" />
      <polygon points="164,88 172,84 172,92 164,96" />
    </g>
    <circle cx="90" cy="108" r="4.5" fill="#0A5E50" />
    <circle cx="188" cy="108" r="4.5" fill="#0A5E50" />
  </svg>
);

export const LogisticsWarehouseIllustration: React.FC = () => (
  <svg viewBox="0 0 280 156" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="156" fill="#FAE8BF" />
    <path d="M140 144L78 113L140 82L202 113L140 144Z" fill="#FEF8E8" />
    {/* Warehouse Roof */}
    <path d="M140 34L188 58L140 82L92 58L140 34Z" fill="#F7C23C" />
    {/* Left Facade */}
    <path d="M92 58L140 82V120L92 96V58Z" fill="#D9820B" />
    {/* Right Facade */}
    <path d="M188 58L140 82V120L188 96V58Z" fill="#A65E05" />
    {/* Loading bays */}
    <polygon points="148,92 158,87 158,108 148,113" fill="#FDEFC3" />
    <polygon points="165,83.5 175,78.5 175,99.5 165,104.5" fill="#FDEFC3" />
    {/* Small Blue Delivery Truck in front */}
    <path d="M132 112L149 103.5L159 108.5L142 117L132 112Z" fill="#60A5FA" />
    <path d="M132 112L142 117V127L132 122V112Z" fill="#2563EB" />
    <path d="M159 108.5L142 117V127L159 118.5V108.5Z" fill="#1E40AF" />
    <circle cx="176" cy="112" r="4.5" fill="#0E8875" />
    <circle cx="184" cy="108" r="3.5" fill="#138A76" />
  </svg>
);

export const ManufacturingFactoryIllustration: React.FC = () => (
  <svg viewBox="0 0 280 156" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="156" fill="#DCEBFB" />
    <path d="M140 144L78 113L140 82L202 113L140 144Z" fill="#EFF6FF" />
    <path d="M90 66L140 42L190 66L140 90L90 66Z" fill="#60A5FA" />
    <path d="M90 66L140 90V122L90 98V66Z" fill="#2563EB" />
    <path d="M190 66L140 90V122L190 98V66Z" fill="#1E40AF" />
    <rect x="116" y="28" width="10" height="28" rx="2" fill="#1E3A8A" />
    <rect x="134" y="22" width="10" height="32" rx="2" fill="#1D4ED8" />
    <g fill="#BFDBFE">
      <polygon points="100,82 110,87 110,97 100,92" />
      <polygon points="118,91 128,96 128,106 118,101" />
      <polygon points="150,96 160,91 160,101 150,106" />
      <polygon points="168,87 178,82 178,92 168,97" />
    </g>
    <circle cx="196" cy="110" r="5" fill="#0E9F6E" />
  </svg>
);

export const FinanceBankIllustration: React.FC = () => (
  <svg viewBox="0 0 280 156" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="156" fill="#E3F2FD" />
    <path d="M140 144L78 113L140 82L202 113L140 144Z" fill="#F1F8FE" />
    <path d="M140 24L184 46L140 68L96 46L140 24Z" fill="#38BDF8" />
    <path d="M96 46L140 68V118L96 96V46Z" fill="#0284C7" />
    <path d="M184 46L140 68V118L184 96V46Z" fill="#0369A1" />
    <circle cx="140" cy="46" r="10" fill="#F6B519" />
    <text x="140" y="50" textAnchor="middle" fill="#170D45" fontSize="12" fontWeight="800">₹</text>
    <g fill="#BAE6FD">
      <polygon points="104,64 112,68 112,92 104,88" />
      <polygon points="120,72 128,76 128,100 120,96" />
      <polygon points="150,76 158,72 158,96 150,100" />
      <polygon points="166,68 174,64 174,88 166,92" />
    </g>
  </svg>
);

export const CompanyIndustryArtwork: React.FC<{ industry: string }> = ({ industry }) => {
  const lower = industry.toLowerCase();
  if (lower.includes('manufactur')) return <ManufacturingFactoryIllustration />;
  if (lower.includes('financ') || lower.includes('nbfc')) return <FinanceBankIllustration />;
  if (lower.includes('pharma') || lower.includes('health')) return <PharmaBuildingIllustration />;
  if (lower.includes('logistic') || lower.includes('transport') || lower.includes('trading')) return <LogisticsWarehouseIllustration />;
  return <ITBuildingIllustration />;
};
