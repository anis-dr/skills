<script lang="ts">
  let { phase }: { phase: "preview" | "draft" | "sending" | "sent" } = $props();
</script>

<svg viewBox="0 0 888 436" class="flight" class:outbound={phase === "sending"} class:returning={phase === "draft"} class:away={phase === "sent"} aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">
      <stop stop-color="white" stop-opacity="0.16"/>
      <stop offset=".42" stop-color="white" stop-opacity=".84"/>
      <stop offset="1" stop-color="white" stop-opacity=".95"/>
    </linearGradient>
    <linearGradient id="far-wing" x1="0" y1=".25" x2=".55" y2=".68">
      <stop stop-color="#f5f5f2"/>
      <stop offset=".3" stop-color="#fffefa"/>
      <stop offset=".72" stop-color="#f6f8ff"/>
      <stop offset="1" stop-color="#d6def2"/>
    </linearGradient>
    <linearGradient id="fold" gradientUnits="userSpaceOnUse" x1="102" y1="91" x2="121" y2="131">
      <stop stop-color="#446397"/>
      <stop offset=".18" stop-color="#6586ba"/>
      <stop offset=".74" stop-color="#a9bedb"/>
      <stop offset="1" stop-color="#dce4ef"/>
    </linearGradient>
    <linearGradient id="inside" gradientUnits="userSpaceOnUse" x1="122" y1="88" x2="142" y2="120">
      <stop stop-color="#354c79"/>
      <stop offset=".34" stop-color="#4a6290"/>
      <stop offset=".94" stop-color="#849ec3"/>
      <stop offset="1" stop-color="#acbcd4"/>
    </linearGradient>
    <linearGradient id="near-wing" x1=".23" y1=".12" x2=".8" y2=".95">
      <stop stop-color="#fffefb"/>
      <stop offset=".39" stop-color="#fefdf8"/>
      <stop offset=".74" stop-color="#e7edf8"/>
      <stop offset="1" stop-color="#bdcfe3"/>
    </linearGradient>
    <linearGradient id="bevel" x1="0" y1="1" x2=".35" y2=".2">
      <stop stop-color="white" />
      <stop offset="1" stop-color="white" stop-opacity=".1"/>
    </linearGradient>
    <path id="silhouette" d="M3 53 Q124 37 282 5 L184 151 143 127 98 165 87 93Z"/>
    <filter id="pulp" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".94" numOctaves="3" stitchTiles="stitch" seed="9"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
  </defs>

  <g class="vapour">
    <path class="loop" d="M-60 308C110 292 262 215 244 151C223 77 131 187 217 223C279 249 363 210 413 179" fill="none" stroke="url(#trail)" stroke-linecap="round" stroke-dasharray="6 7" stroke-width="1.9"/>
  </g>
  <g transform="translate(328 78)">
    <g class="plane">
      <path d="M87 93 282 5 98 165Z" fill="url(#fold)"/>
      <path d="M98 165 282 5 143 127Z" fill="#687da3"/>
      <path d="M98 165 108 103 282 5 143 127Z" fill="url(#inside)"/>
      <path d="M97.7 165 108 103 282 5Z" fill="#cdd9ea" opacity=".42"/>
      <path d="M3 53 Q124 37 282 5 L87 93Z" fill="url(#far-wing)"/>
      <path d="m3 53 84 40 195-88" stroke="#eff6ff" stroke-width="1.2" stroke-linejoin="round" fill="none"/>
      <path d="M3 53 Q124 37 282 5" stroke="#fffefa" stroke-width="1" fill="none"/>
      <path d="M108 103 282 5Q237 76 184 151Z" fill="url(#near-wing)"/>
      <path d="M108 103 282 5 114 105Z" fill="url(#bevel)"/>
      <path d="M98 165 108 103 282 5" stroke="#e6eefb" stroke-width="1" fill="none"/>
      <path d="M108 103 184 151 Q237 76 282 5" stroke="#f5f5f2" stroke-width=".9" fill="none"/>
      <path d="m108 103 76 48" stroke="#bccfe4" stroke-width=".8"/>
      <use href="#silhouette" filter="url(#pulp)" opacity=".135" style="mix-blend-mode:multiply"/>
    </g>
  </g>
</svg>

<style>
  .flight {
    overflow: visible;
    display: block;
    position: absolute;
    pointer-events: none;
    top: 40%;
    left: 50%;
    width: max(100%, clamp(432px, 135vw, 526px));
    transform: translate(-50%, -40%);
  }
  .plane, .vapour {
    transform-origin: 46% 58%;
    transform-box: fill-box;
  }
  .returning .plane, .returning .vapour, .away .plane, .away .vapour { opacity: 0; }
  @media (max-width: 540px) {
    .loop { stroke-width: 2.3px; stroke-dasharray: 6 8; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .outbound .plane { animation: glide 670ms .12s cubic-bezier(.17,.74,.24,1) both; }
    .outbound .vapour { animation: condense 600ms .12s ease-out both; }
    .returning .plane { animation: return 390ms cubic-bezier(.45,0,.6,.99) both; }
    .returning .vapour { animation: evaporate 290ms ease-out both; }
    .away .plane { animation: launch 760ms cubic-bezier(.56,0,.86,.6) both; }
    .away .vapour { animation: evaporate 670ms 180ms ease-out both; }
  }
  @keyframes glide {
    0% { transform: translate(-62px,64px) rotate(15deg) scale(.42); opacity: 0; }
    28% { opacity: 1; }
    76% { transform: translate(-3px,-2px) rotate(-1.4deg); }
    100% { transform: none; opacity: 1; }
  }
  @keyframes condense {
    0%, 18% { opacity: 0; transform: translate(-32px,7px); }
    100% { opacity: 1; transform: none; }
  }
  @keyframes return {
    0% { transform: none; opacity: 1; }
    25% { transform: translate(4px,-3px) rotate(-2deg); }
    68% { opacity: .95; }
    100% { transform: translate(-64px,62px) rotate(18deg) scale(.36); opacity: 0; }
  }
  @keyframes launch {
    0% { opacity: 1; transform: none; }
    23% { transform: translate(-9px,6px) rotate(3deg); }
    100% { opacity: 1; transform: translate(680px,-330px) rotate(-8deg) scale(.58); }
  }
  @keyframes evaporate {
    from { opacity: 1; transform: none; }
    to { opacity: 0; transform: translate(-25px,6px); }
  }
</style>
