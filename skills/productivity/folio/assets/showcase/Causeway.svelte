<script lang="ts">
  let minutes = $state(0);
  const time = $derived(String(8 + Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0"));
  const tide = $derived((1 - Math.cos(Math.PI * minutes / 360)) / 2);
  // Higher ground at the two ends leaves two short stubs at high tide.
  const gap = $derived(Math.sqrt(Math.max(0, tide - .29) / .71) * 38);
  const dry = $derived((50 - gap) + " " + 2 * gap + " " + (50 - gap) + " 100");
  const road = "M-10 421 C143 378 291 406 354 351 S451 286 598 282 S731 249 806 241";
</script>

<figure>
  <svg viewBox="0 0 1040 470" role="img" aria-label={gap ? "Water covers the middle of the winding road to the lighthouse." : "A winding causeway links the mainland to the lighthouse."}>
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="#98b5bb"/><stop offset="1" stop-color="#fbdfb0"/>
      </linearGradient>
      <linearGradient id="channel" x2=".3" y2="1">
        <stop stop-color="#508e94"/><stop offset="1" stop-color="#164657"/>
      </linearGradient>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".51" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
      <pattern id="lines" width="10" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
        <path d="M0 1H10" stroke="#f5da9c" stroke-width="2" opacity=".42"/>
      </pattern>
    </defs>
    <rect width="1040" height="180" fill="url(#sky)"/>
    <circle cx={202 + minutes * .65} cy={105 - 60 * tide} r="48" fill="#fff0c4"/>
    <path d="M0 48 L140 55 103 56 318 67 0 66 M1040 20 L798 44 870 44 580 68 1040 45 M460 107 L710 93 654 100 940 96Z" fill="#f9e9c6" opacity=".62"/>
    <path d="M0 105 L85 114 166 137 241 131 315 150 454 141 537 148 601 135 710 152 855 128 947 134 1040 108 V170 H0" fill="#56717b" opacity=".66"/>
    <rect y="153" width="1040" height="317" fill="url(#channel)"/>
    <g fill="none" stroke-linecap="round">
      {#each Array(128) as _, i}
        {@const x = (i * 487) % 1100 - 40}
        {@const y = 157 + (i * 109 % 310)}
        <path d={'M'+x+' '+y+'h'+ (18 + i*23%81)} stroke={i%3 === 0 ? "#b0d6c2" : "#8bc2bd"} stroke-width={1 + i%3} opacity={.16 + .05*(i%6)}/>
      {/each}
      {#each Array(21) as _, i}
        <path d={'M'+(132 + minutes*.65 + i*53%84)+' '+(157+i*4.2)+'h'+(8+i*17%81)} stroke="#ffe8ad" stroke-width="2" opacity=".64"/>
      {/each}
    </g>
    <g fill="#cbaa74" opacity={1 - tide}>
      <path d="M0 237 Q349 257 214 294 T316 324 Q535 321 320 381 L0 455Z"/>
      <path d="M1040 259 Q644 265 629 327 Q618 354 524 376 Q705 346 808 359 L1040 320Z"/>
      <path d="M0 237 Q349 257 214 294 T316 324 Q535 321 320 381 L0 455Z" fill="url(#lines)"/>
    </g>
    <g fill="none" stroke-dasharray={dry}>
      <path pathLength="100" d={road} stroke="#132f38" stroke-width="27"/>
      <path pathLength="100" d={road} stroke="#929459" stroke-width="21"/>
      <path pathLength="100" d={road} stroke="#f5d99e" stroke-width="13"/>
    </g>
    {#if gap > 12}
      <g transform={'translate(' + (380 + tide * 45) + ' ' + (190 + tide * 205) + ')'}>
        <path d="M-33 1L41 -3 32 7H-21Z" fill="#ba4332"/>
        <path d="M-11 0V-15H11V0 M-17 -17H17V-14H-17" fill="#ffe7b3"/>
        <path d="M-23 -1V-36 M-23 -31L18 -3" stroke="#102d36" stroke-width="2"/>
        <path d="M-60 9H44 M-38 14H15" stroke="#edd8a9" stroke-width="2"/>
      </g>
    {/if}
    <path d="M605 236 L667 225 693 208 769 194 807 200 892 179 953 194 981 217 1040 225 V261 L959 254 863 268 732 248Z" fill="#142f39"/>
    <path d="M632 233 L714 205 780 192 851 197 912 177 948 190 972 212 923 204 878 220 794 215 767 235Z" fill="#8b9252"/>
    <path d="M700 231L738 212 759 215 856 200 948 188 965 205 890 205 790 231" fill="url(#lines)"/>
    <g transform="translate(842 196)">
      <path d="M-19 0L-11 -109H11L20 0Z" fill="#ffe6af"/>
      <path d="M-13 -81H13L15 -53H-15Z" fill="#b43b28"/>
      <path d="M1 -109H11L20 0H4Z" fill="#0e3440" opacity=".31"/>
      <path d="M-18 -111H18V-105H-18 M-16 -133L0 -144 16 -133Z M-12 -133H11V-110H-12Z M-6 0V-17H3V0Z" fill="#142935"/>
      <path d="M-9 -130H-2V-114H-9 M2 -130H8V-114H2" fill="#ffe8b3"/>
      <path d="M0 -143V-158 M-17 -110V-119H17V-110" stroke="#142935" fill="none" stroke-width="2"/>
    </g>
    <path d="M729 199V173H805V199Z" fill="#ffe7af"/>
    <path d="M718 174L740 153H792L811 174Z" fill="#b83c2b"/>
    <path d="M739 199V178H749V199 M760 180H769V190H760 M782 180H791V190H782" fill="#25383d"/>
    <path d="M691 207V195L703 193 707 185H731V207Z" fill="#eae6ce"/>
    <path d="M696 208H705 M719 208H728 M705 194H712V187H709Z" stroke="#1b3138" stroke-width="6"/>
    <path d="M0 470V321L61 342 84 364 147 366 196 389 153 399 251 427 280 406 315 412 382 401 478 470Z" fill="#192f36"/>
    <path d="M0 334L122 375 86 379 32 405 0 394 M49 470L139 424 225 439 309 423 387 414 453 470Z" fill="#787c45"/>
    <path d="M63 470L200 441 356 418 428 470Z" fill="url(#lines)"/>
    <path d="M437 86q16 -9 28 1q11 -15 27 -13 M511 104q10 -5 18 2q6 -10 18 -10 M538 63q6 -4 11 1q4 -7 12 -7" fill="none" stroke="#253e46" stroke-width="3"/>
    <rect width="100%" height="100%" filter="url(#paper)" opacity=".25" style="mix-blend-mode:overlay"/>
  </svg>
  <figcaption>
    <output>{time}</output>
    <input type="range" min="0" max="360" step="5" bind:value={minutes} aria-label="Time of day" aria-valuetext={time}/>
    <span>14:00</span>
  </figcaption>
</figure>

<style>
  :global(body.doc-wide main) { max-width: 1000px; }
  :global(main > :is(p, .doc-footer, .doc-header, .doc-masthead)) { max-width: 610px; margin-inline: auto; }
  :global(main > p) { font: clamp(1.17rem, 2vw, 1.4rem)/1.55 Georgia, serif; }
  :global(main h1) { font: 400 clamp(2.6rem, 6.4vw, 4.75rem)/1 Georgia, serif; letter-spacing: -.056em; }
  figure { margin: 2rem 0; border: none; background: transparent; padding: 0; border-radius: 0; }
  svg { width: 100%; display: block; }
  figcaption { display: flex; margin: 12px auto 0; max-width: 610px; align-items: center; gap: 16px; font: 500 .875rem var(--mono); color: var(--muted); }
  output { color: var(--ink); }
  input { flex: 1; min-width: 0; height: 36px; cursor: ew-resize; accent-color: light-dark(#a83723,#ffa58b); }
  @media (max-width: 600px) { figure { margin-inline: -18px; } figcaption { padding-inline: 18px; } }
  @media (scripting: none), print { figcaption { display: none; } }
</style>
