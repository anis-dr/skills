<script lang="ts">
  let { index }: { index: number } = $props();

  const morning = $derived(index === 0);
  const sunset = $derived(index === 2);
  const sky = $derived(["#ffd493", "#95cddf", "#f4a18b"][index]);
  const water = $derived(["#749f9e", "#398a93", "#736795"][index]);
  const far = $derived(["#9c9a78", "#6b9995", "#a6687e"][index]);
  const near = $derived(["#43696a", "#23565e", "#4d4869"][index]);
  const ink = $derived(["#173e42", "#133c43", "#322e4b"][index]);
</script>

<svg viewBox="0 0 800 415" role="img" aria-label={["A boat approaches the pier", "Tall rocks stand in a turquoise bay", "The tower at sunset"][index]}>
  <rect width="800" height="415" fill={sky}/>
  <circle cx={morning ? 294 : 577} cy={sunset ? 174 : 114} r={sunset ? 92 : 59} fill="#fff0c6"/>
  <path d="M0 92Q37 90 61 74Q118 34 146 70Q162 56 185 68L223 73Q243 71 285 92ZM456 72Q495 63 504 54Q529 39 553 52Q563 46 599 56Q621 64 678 72Z" fill="#fff2cd" opacity=".55"/>
  <path d="M800 222V63L756 74L713 112L684 107L637 148L611 147L602 155L578 142L519 147L491 166L450 158L371 188L320 141L271 162L229 166L211 148L91 142L35 124L0 123V230Z" fill={far}/>
  <path d="M0 137L43 129L67 104L89 109L101 98L113 100L197 156L257 172L265 181L321 193L341 215L388 219L421 244H0Z" fill={near}/>
  <rect y="219" width="800" height="196" fill={water}/>
  {#each Array(90) as _, n}
    <path d={"M" + ((n * 197) % 803 - 27) + " " + (221 + n * 27 % 201) + "h" + (7 + n * 17 % 59)} stroke="#ffefd2" opacity={n % 3 ? .33 : .62} stroke-width={n % 3 ? 1.4 : 2.5}/>
  {/each}
  {#each Array(17) as _, n}
    {@const width = 130 - n * 5}
    <path d={"M" + ((morning ? 294 : 577) - width / 2 + Math.sin(n * 13) * 24) + " " + (224 + n * 9) + "h" + width} stroke="#fce5bf" opacity={sunset ? .75 : .36} stroke-width={n % 2 ? 4 : 2}/>
  {/each}
  {#if morning}
    <g transform="translate(392 243)">
      <path d="M-28 57H319L233 49H-39Z" fill="#f7e1b9"/>
      <path d="M-41 30L22 31V16H134V34H189L160 58H-20Z" fill={ink}/>
      <rect x="-15" y="9" width="152" height="26" fill="#fae7bc"/>
      <path d="M26 10V-9H103L110 10Z" fill="#fff1cc"/>
      <rect x="45" y="-23" width="16" height="15" fill="#bf5339"/>
      <path d="M80 6V-51M70 -42H92" stroke={ink} stroke-width="3"/>
      <path d="M81 -49L110 -43L81 -39Z" fill="#db503a"/>
      {#each Array(9) as _, i}<rect x={-9 + i * 16} y="16" width="10" height="9" rx="1" fill={near}/>{/each}
      <path d="M-29 44H175L167 51H-23Z" fill="#bd583b"/>
    </g>
    <g fill={ink}>
      <path d="M0 301L212 331V350L0 337Z"/>
      {#each Array(5) as _, i}<rect x={i * 48} y={270 + i * 10} width={20 - i * 2} height="144"/>{/each}
    </g>
  {:else if sunset}
    <path d="M0 305L79 273L140 283L195 212L280 188L378 223L397 266L477 289L501 322L641 368L800 361V415H0Z" fill={ink}/>
    <path d="M84 279L190 202L281 189L382 219L314 252L282 248L232 267Z" fill={near}/>
    <g transform="translate(265 83)">
      <path d="M-12 0H12L24 123H-24Z" fill="#fbe1ba"/>
      <path d="M-13 16H13L17 48H-17ZM-20 77H20L23 104H-23Z" fill="#c13e35"/>
      <path d="M-12 0H-1L-3 122H-24Z" fill={ink} opacity=".21"/>
      <path d="M-24 0H24V9H-24ZM-13 -21H13L21 -15H-21Z" fill={ink}/>
      <path d="M-11 -14H11V0H-11Z" fill="#fff5ba" stroke={ink} stroke-width="3"/>
      <path d="M16 126V88H81V136Z" fill="#f8d7ae"/>
      <path d="M6 91L39 73H67L87 91Z" fill="#b54439"/>
      <path d="M5 130V104H15V130ZM36 116V99H47V116Z" fill={ink}/>
    </g>
  {:else}
    <path d="M451 292L483 278L489 230L504 208L519 161L533 158L549 207L565 211L573 273L609 295Z" fill={near}/>
    <path d="M451 292L483 267L488 231L514 206L528 160L517 263L506 290Z" fill={ink}/>
    <path d="M603 256L620 240L639 198L658 182L667 206L673 247L697 255Z" fill={near}/>
    <path d="M104 415L245 313L265 328L308 294L323 263L350 247L389 309L413 323L417 364L527 415Z" fill={ink}/>
    <path d="M306 343L343 266L357 257L359 315L381 339L376 374Z" fill={near}/>
  {/if}
  <g fill="none" stroke={ink} stroke-width="3" stroke-linecap="round">
    <path d="M404 98Q414 95 426 108Q430 93 445 90M451 114Q462 112 470 119Q474 109 482 109M377 71Q384 70 393 78Q398 70 408 69"/>
  </g>
  <path d="M800 415V270L736 297L730 309L689 312L616 378L543 415Z" fill={ink}/>
  {#each Array(18) as _, i}
    <path d="M0 0L-11 2L-6 -12L-9 -10L-3 -24L-6 -21L0 -42L6 -21L3 -24L9 -10L6 -12L11 2Z" fill={ink}
      transform={"translate(" + (660 + i * 9) + " " + (370 - i * 5) + ") scale(" + (.6 + i * 11 % 7 / 5) + ")"}/>
  {/each}
</svg>

<style>
  svg { display: block; width: 100%; height: auto; }
</style>
