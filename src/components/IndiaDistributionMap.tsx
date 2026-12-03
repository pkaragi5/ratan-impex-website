export function IndiaDistributionMap() {
  return (
    <div className="relative w-full aspect-[4/4.3] max-w-[440px] mx-auto select-none">
      <svg
        viewBox="0 0 400 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Stylised map of India showing dispatch origin in Hyderabad serving businesses nationwide"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id="hyd-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C6A46A" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#42121F" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#260B13" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Minimal Architectural Silhouette of India */}
        <path
          d="M148 34 L170 28 L194 42 L206 60 L195 82 L212 96 L236 112 L262 122 L292 126 L316 114 L344 118 L354 134 L334 148 L338 164 L318 176 L304 162 L286 172 L274 198 L256 218 L242 246 L216 270 L192 296 L186 334 L168 378 L152 406 L142 384 L126 346 L112 308 L98 272 L86 242 L58 228 L44 206 L64 192 L50 176 L72 158 L98 148 L112 126 L110 96 L124 72 L134 50 Z"
          fill="#F5EBDD"
          fillOpacity="0.58"
          stroke="#C6A46A"
          strokeOpacity="0.55"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Delicate Directional Supply Arcs Originating from Hyderabad (~166, 268) */}
        <g
          stroke="#42121F"
          strokeOpacity="0.34"
          strokeWidth="1.2"
          strokeDasharray="3.5 4.5"
          strokeLinecap="round"
        >
          {/* Northbound directional arc */}
          <path d="M166 268 Q144 185 156 108" />
          {/* Westbound directional arc */}
          <path d="M166 268 Q128 248 92 224" />
          {/* Eastbound directional arc */}
          <path d="M166 268 Q216 216 268 184" />
          {/* Northeast directional arc */}
          <path d="M166 268 Q242 195 316 146" />
          {/* Southbound directional arc */}
          <path d="M166 268 Q162 318 154 374" />
        </g>

        {/* Subtle Terminal Dots (Non-state-specific directional endpoints) */}
        <g fill="#C6A46A" fillOpacity="0.72">
          <circle cx="156" cy="108" r="2.6" />
          <circle cx="92" cy="224" r="2.6" />
          <circle cx="268" cy="184" r="2.6" />
          <circle cx="316" cy="146" r="2.6" />
          <circle cx="154" cy="374" r="2.6" />
        </g>

        {/* Ambient Halo at Hyderabad Origin */}
        <circle cx="166" cy="268" r="44" fill="url(#hyd-glow)" />

        {/* Concentric Origin Pulse Rings */}
        <circle
          cx="166"
          cy="268"
          r="20"
          stroke="#C6A46A"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <circle
          cx="166"
          cy="268"
          r="11"
          stroke="#42121F"
          strokeOpacity="0.55"
          strokeWidth="1"
        />

        {/* Central Hyderabad Marker */}
        <circle cx="166" cy="268" r="5" fill="#42121F" stroke="#F5EBDD" strokeWidth="1.5" />

        {/* Clean Editorial Origin Label */}
        <g transform="translate(182, 257)">
          <rect
            x="0"
            y="0"
            width="118"
            height="34"
            rx="2"
            fill="#260B13"
            fillOpacity="0.94"
            stroke="#C6A46A"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          <text
            x="10"
            y="14"
            fill="#C6A46A"
            fontSize="8"
            fontFamily="Figtree, sans-serif"
            fontWeight="600"
            letterSpacing="1.2"
          >
            DISPATCH HUB
          </text>
          <text
            x="10"
            y="26"
            fill="#F5EBDD"
            fontSize="10.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontWeight="500"
          >
            Hyderabad · Est. 2005
          </text>
        </g>
      </svg>
    </div>
  );
}
