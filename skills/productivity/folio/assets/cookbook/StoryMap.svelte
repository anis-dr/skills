<script lang="ts">
  let { route = "ridge", section = -1, view = "0 0 800 460", labels = true }: {
    route?: "plain" | "ridge" | "cove";
    section?: number;
    view?: string;
    labels?: boolean;
  } = $props();

  const id = $props.id();
  const land = "M-30 -30H830V215Q803 246 734 261L703 271Q694 276 696 286L701 295Q710 316 681 326Q593 372 543 311Q523 288 484 290Q455 292 447 316Q433 348 472 364Q518 382 475 402Q437 429 364 414Q326 405 311 375Q296 341 252 352Q196 363 192 314L184 289Q165 258 129 286Q88 333 105 378Q122 423 75 438L-30 448Z";
  const trail = $derived([
    "M220 330Q236 312 238 289L258 273L255 230L291 199L308 202L326 179",
    route === "ridge"
      ? "M326 179L341 160L359 165L377 144L378 125L403 121L415 105L430 114L444 95L463 102L490 91L525 120"
      : "M326 179L351 204L385 210L403 237L461 256L486 242L515 247L531 237",
    route === "ridge"
      ? "M525 120L561 134L584 165L606 169L611 189L638 184L658 202L652 225L666 249L655 282"
      : "M531 237L558 241L570 264L601 281L632 274L655 282",
  ]);
  const stops = $derived([[220,330], [326,179], route === "ridge" ? [525,120] : [531,237], [655,282]]);

  // One irregular contour repeated at different scales around each summit.
  const contour = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const r = 100 + Math.sin(a * 4) * 11 + Math.cos(a * 7) * 6 + Math.cos(a * 13);
    return (i ? "L" : "M") + Math.round(Math.cos(a) * r) + " " + Math.round(Math.sin(a) * r);
  }).join("") + "Z";
</script>

<svg xmlns="http://www.w3.org/2000/svg" viewBox={view} role="img" aria-label="Map of the ferry landing, the ridge above Seal Cove and the lighthouse">
  <defs>
    <path id={id + "land"} d={land}/>
    <clipPath id={id + "clip"}><use href={"#" + id + "land"}/></clipPath>
    <path id={id + "contour"} d={contour}/>
    <pattern id={id + "paper"} patternUnits="userSpaceOnUse" width="12" height="12">
      <circle cx="4" cy="4" r=".55" fill="#3f7667" opacity=".45"/>
      <circle cx="10" cy="10" r=".45" fill="#3f7667" opacity=".48"/>
    </pattern>
  </defs>
  <rect width="800" height="460" fill="#a6cecf"/>
  <g fill="none" stroke="#ddeddf" stroke-linejoin="round">
    {#each [100, 64, 36] as width}
      <use href={"#" + id + "land"} stroke-width={width} opacity=".35"/>
    {/each}
    <path d="M193 350Q180 385 199 424L205 460" stroke-width="2.5" stroke-dasharray="8 6"/>
  </g>
  <use href={"#" + id + "land"} fill="#fbf3da" stroke="#498681" stroke-width="1.5"/>
  <g clip-path={"url(#" + id + "clip)"}>
    <path fill="#d6e1ba" d="M0 198L58 154L73 158L94 137L163 152L227 129L246 147L312 112L300 80L361 28L415 34L466 0H800V167L716 200L681 187L641 230L618 211L511 236L485 207L447 219L395 161L383 197L349 175L336 214L290 217L317 261L212 257L167 196L105 266L0 247Z"/>
    <path fill="#c0d5aa" d="M338 125L376 80L414 91L440 38L498 63L561 0H743L720 77L689 60L658 104L616 121L604 167L559 156L501 194L484 167L380 147Z"/>
    <g fill="none" stroke="#6a9262">
      {#each [[524,98,-9,1.5,.76],[105,40,12,1.35,.91],[8,397,50,1.2,.62],[762,164,-35,1,.56]] as hill}
        <g transform={"translate(" + hill[0] + " " + hill[1] + ") rotate(" + hill[2] + ") scale(" + hill[3] + " " + hill[4] + ")"}>
          {#each Array(18) as _, i}
            <use href={"#" + id + "contour"} transform={"scale(" + (i * .092 + .07) + ")"}
                stroke-width={i % 5 === 0 ? 1.3 : .8} opacity={i % 5 === 0 ? .53 : .4} vector-effect="non-scaling-stroke"/>
          {/each}
        </g>
      {/each}
    </g>
    <path fill={"url(#" + id + "paper)"} d="M0 0H800V460H0Z"/>
    <g stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M-25 227Q130 143 205 241L229 269Q261 278 311 333L334 332L362 358Q428 390 425 352Q384 263 500 268Q545 266 579 302L652 306L735 211Q766 192 813 187" stroke="#b3a184" stroke-width="8"/>
      <path d="M-25 227Q130 143 205 241L229 269Q261 278 311 333L334 332L362 358Q428 390 425 352Q384 263 500 268Q545 266 579 302L652 306L735 211Q766 192 813 187" stroke="#fffdf4" stroke-width="5.5"/>
      <path d="M264 0L231 62L233 106L194 128L206 176L192 219L224 245L230 266M368 358L391 333L376 289L388 264L372 227L275 174L242 113" stroke="#aaa189" stroke-width="2"/>
      <path d="M207 2Q227 56 181 90T161 174T115 303M392 0Q372 53 346 54T279 109Q232 146 259 196T213 292L186 314" stroke="#6fa9ae" stroke-width="3"/>
    </g>
    {#each Array(17) as _, i}
      <rect x={228 + (i % 6) * 12} y={286 + Math.floor(i / 6) * 13} width={i % 3 ? 8 : 6} height="7" fill="#998469" transform="rotate(20 234 301)" />
    {/each}
  </g>
  <path stroke="#534d40" stroke-width="5" fill="none" d="M211 321L195 347L209 355"/>
  <g fill="#2f4940" font-family="Georgia,serif" font-size="30" font-style="italic" letter-spacing=".3" stroke="#fff9e2" stroke-width="4" paint-order="stroke">
    {#if labels}
      <text x="63" y="122">West Hill</text>
      <text x="472" y="65">North Ridge</text>
      <text x="237" y="380">Ferry</text>
      <text x="492" y="411" fill="#286772" stroke="#b7dada">Seal Cove</text>
    {/if}
  </g>
  {#if route !== "plain"}
    <g stroke-linejoin="round" fill="none" stroke-linecap="round">
      {#each trail as d}<path {d} stroke="#fffdf4" stroke-width="13"/>{/each}
      {#each trail as d, i}<path {d} stroke={section === -1 || section >= i ? "#cc481c" : "#8e9589"} stroke-width="7"/>{/each}
    </g>
    {#each stops as [x,y], i}
      <circle cx={x} cy={y} r="8" fill="#fffdf4" stroke="#293c35" stroke-width="4"/>
      {#if section === i - 1 && section >= 0}
        <circle cx={x} cy={y} r="20" fill="#cc481c" fill-opacity=".18" stroke="#cc481c" stroke-width="2"/>
      {/if}
    {/each}
  {/if}
  <g transform="translate(655 253)">
    <path d="M-6 16L-4 -4H4L6 16Z" stroke="#2b423c" stroke-width="2" fill="#fff9ed"/>
    <path d="M-5 2H5V7H-5Z" fill="#cb4519"/>
    <path d="M-8 -4H8L0 -12Z" fill="#2b423c"/>
  </g>
</svg>

<style>
  svg { display: block; width: 100%; height: auto; }
</style>
