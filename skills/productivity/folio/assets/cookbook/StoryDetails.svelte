<script lang="ts">
  import { AnnotatedScreenshot } from "$ui/annotated-screenshot";
  const points = [
    { x: 19, y: 61, title: "Above the village", text: "The path leaves the last cottages and starts to climb. There’s still a long way to the ridge." },
    { x: 46, y: 22, title: "High point", text: "At 2.8 km the trail reaches 280 metres. The track levels off before the descent." },
    { x: 78, y: 48, title: "The switchbacks", text: "The path drops sharply before it meets the shoreline." },
  ];
  const curve = "M60 272L91 260L111 245L126 223L152 208L172 199L201 163L230 144L268 130L299 101L317 82L343 76L368 75L398 80L432 81L450 100L491 103L519 122L560 137L584 145L624 163L640 194L666 233L696 247L739 251L760 260";
</script>

<AnnotatedScreenshot {points} label="Elevation along North Ridge" active={1}>
  {#snippet image()}
    <svg viewBox="0 0 800 340" role="img" aria-label="The route climbs to 280 metres at 2.8 kilometres, then descends to the coast">
      <rect width="800" height="340" fill="#143f39"/>
      <g stroke="#fff" opacity=".15" stroke-dasharray="4 6">
        {#each [75,141,207,273] as y}<path d={"M60 " + y + "h700"}/>{/each}
        {#each [60,173,286,399,512,625,738] as x}<path d={"M" + x + " 65v208"}/>{/each}
      </g>
      <path d={curve + "V273H60Z"} fill="#416952"/>
      <path d={curve} stroke="#e1eea5" stroke-linejoin="round" stroke-width="4" fill="none"/>
      {#each points as point}
        <circle cx={point.x * 8} cy={point.y * 3.4} r="6" fill="#e1eea5" stroke="#143f39" stroke-width="2"/>
      {/each}
      <g font-family="Helvetica, sans-serif" font-size="30" fill="#f2f4df">
        <text x="60" y="47">280 m</text>
        <text x="60" y="315">Pier</text>
        <text x="760" y="315" text-anchor="end">6.2 km</text>
      </g>
    </svg>
  {/snippet}
</AnnotatedScreenshot>
