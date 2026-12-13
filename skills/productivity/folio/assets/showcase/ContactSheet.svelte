<script lang="ts">
  // One boat, two lenses. Keep the crops and frame numbers in shooting order.
  const takes = [
    { x: 42, scale: .81, sun: 160, sky: "#81acaf", sea: "#368082" },
    { x: 80, scale: 1.2, sun: 166, sky: "#f1c697", sea: "#51797c" },
    { x: 166, scale: .93, sun: 172, sky: "#e9a077", sea: "#566a71" },
    { x: 47, scale: .45, sun: 102, sky: "#dc7d62", sea: "#534959" },
    { x: 105, scale: .54, sun: 105, sky: "#c25c4f", sea: "#443f50" },
    { x: 170, scale: .38, sun: 110, sky: "#8a5361", sea: "#353448" },
  ];
</script>

<svg viewBox="0 0 754 442" role="img" aria-label="Six consecutive frames of a sailboat at dusk. Frame 11, with the sail crossing the sun, is circled in red.">
  <defs>
    <linearGradient id="haze" x2="0" y2="1">
      <stop stop-color="#213753" stop-opacity=".24"/>
      <stop offset="1" stop-color="#ffe3ae" stop-opacity=".62"/>
    </linearGradient>
    <filter id="grain">
      <feTurbulence baseFrequency=".62" numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <pattern id="film" width="30" height="14" patternUnits="userSpaceOnUse">
      <rect x="8" y="1" width="14" height="11" rx="2" fill="#ded4bb"/>
    </pattern>
    <g id="boat">
      <path d="M-43 -7 L44 -9 Q39 -1 29 0 H-30 Z" fill="#182331"/>
      <path d="M-8 -7 V-83" stroke="#212331" stroke-width="1.6"/>
      <path d="M-11 -80 L-11 -14 L-39 -13 Q-21 -46 -11 -80" fill="#ffedc4"/>
      <path d="M-5 -71 Q24 -56 33 -16 L-5 -12Z" fill="#f9dba9"/>
      <path d="M-5 -49 Q12 -44 23 -37 L26 -32 Q12 -37 -5 -43Z" fill="#db5e36"/>
      <path d="M-8 -83 L-21 -81 L-8 -78" fill="#ea472c"/>
      <path d="M-34 2 L32 2 L-18 6 L42 8 L-86 5Z" fill="#fce6b5" opacity=".65"/>
    </g>
  </defs>
  <rect width="754" height="442" rx="3" fill="#161416"/>
  {#each [0, 1] as strip}
    <rect x="4" y={strip * 224} width="746" height="14" fill="url(#film)"/>
    <rect x="4" y={196 + strip * 224} width="746" height="14" fill="url(#film)"/>
  {/each}
  {#each takes as take, i}
    {@const x = 17 + (i % 3) * 244}
    {@const y = 22 + Math.floor(i / 3) * 224}
    <svg {x} {y} width="232" height="150" viewBox="0 0 232 150" overflow="hidden">
      <rect width="232" height="100" fill={take.sky}/>
      <rect width="232" height="100" fill="url(#haze)"/>
      <circle cx={take.sun} cy={i < 3 ? 38 + 11 * i : 60 + 11 * (i - 3)} r={i < 3 ? 22 : 29} fill="#ffe7aa"/>
      <path d="M-10 76 L9 74 36 79 45 78 64 85 112 88 126 83 143 84 171 72 181 74 210 61 250 68 V99 H-10Z" fill="#273847" opacity=".48"/>
      <rect y="91" width="232" height="60" fill={take.sea}/>
      {#each Array(31) as _, k}
        <path d={'M' + (k*47 % 226) + ' ' + (94 + (k*19 % 54)) + 'h' + (4 + k*7 % 36)} stroke="#f8cfa0" stroke-opacity=".33" stroke-width={k%3 === 0 ? 1.4 : .6}/>
        <path d={'M' + (take.sun - 20 + Math.sin(k * 8) * 11) + ' ' + (92 + k * 1.95) + 'h' + (15 + Math.cos(k) * 13 + k % 12)} stroke="#ffce86" stroke-opacity={.8 - k / 60} stroke-width="1.2"/>
      {/each}
      <use href="#boat" transform={'translate(' + take.x + ' ' + (i < 3 ? 118 : 104) + ') scale(' + take.scale + ')'}/>
      {#if i >= 3}
        <path d="M-4 109 L16 110 26 121 39 122 58 136 93 150 H-4 M236 119 L216 128 202 127 165 150 H236" fill="#201e2d"/>
        <path d="M188 38 q7 -4 11 1 q4 -6 11 -5 M42 30 q4 -2 7 1 q2 -4 6 -4" fill="none" stroke="#393243" stroke-width="1.3"/>
      {/if}
    </svg>
    <g font-family="monospace" font-size="14" fill="#f3b463">
      <text class="number" x={x+3} y={y+166}>{String(i+7).padStart(2, '0')}</text>
      <path d={'M'+(x+40)+' '+(y+158)+'h10l-10 8z'}/>
      <text x={x+154} y={y+166} letter-spacing="2">ISO 400</text>
    </g>
  {/each}
  <rect width="100%" height="100%" filter="url(#grain)" opacity=".14" style="mix-blend-mode:screen"/>
  <path d="M439 239 C368 218 257 239 246 300 S299 397 370 399 C529 403 553 272 443 247 C378 227 307 247 283 261"
    fill="none" stroke="#ff4229" stroke-width="6" stroke-linecap="round" opacity=".92"/>
</svg>

<style>
  @media (max-width: 600px) { .number { font-size: 24px; } }
  svg { display: block; }
  svg[role] { width: 100%; margin: 30px 0; box-shadow: 0 8px 18px #130c0714; }
</style>
