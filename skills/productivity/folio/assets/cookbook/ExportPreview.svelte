<script lang="ts">
  let { width, height }: { width: number; height: number } = $props();
  const id = $props.id();
</script>

<div class="preview" role="img" aria-label={width + " by " + height + " pixel output relative to the original"}>
  <div class="original">
    <svg viewBox="0 0 360 240" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stop-color="#9dabc8"/><stop offset=".65" stop-color="#ffcd9a"/><stop offset="1" stop-color="#f4a072"/>
        </linearGradient>
      </defs>
      <g id={id + "-picture"}><rect width="360" height="240" fill={"url(#" + id + ")"}/>
      <circle cx="241" cy="108" r="40" fill="#fff3cd"/>
      <path d="M0 95L40 105 83 87 103 91 153 127 180 130 201 149 303 114 360 121V240H0Z" fill="#928094"/>
      <path d="M0 88L34 107 77 118 124 148 171 157 210 166 255 155 332 118 360 120V240H0Z" fill="#645978"/>
      <path d="M0 117L39 136 93 147 159 169 207 178 265 160 360 166V240H0Z" fill="#403b59"/>
      <path d="M0 183L147 176 243 181 310 160 360 151V240H0Z" fill="#232943"/>
      <path d="M0 182L182 176 283 179 176 182 246 185 108 191 196 195 81 200 147 205 0 210Z" fill="#e5a583"/>
      <path d="M93 63q8 0 12 6q4-9 13-10q-8 5-12 14q-5-6-13-10M125 54q6 1 8 4q3-6 9-7q-6 4-8 10q-4-5-9-7" fill="#403b59"/>
      </g>
    </svg>
    <span class="size">2400 × 1600</span>
  </div>
  <div class="output">
    <svg viewBox="0 0 360 240" style:width={width / 24 + "%"} aria-hidden="true"><use href={"#" + id + "-picture"}/></svg>
    <span class="size">{width} × {height}</span>
  </div>
</div>

<style>
  .preview { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(12px, 3vw, 24px); margin: 24px 0; }
  .original, .output { display: grid; grid-template-rows: 1fr auto; justify-items: center; align-items: center; gap: 10px; }
  svg { width: 100%; height: auto; border-radius: 4px; }
  .output { position: relative; isolation: isolate; }
  .output::before { content: ""; position: absolute; inset: 0 0 calc(1.5em + 10px); z-index: -1; background: radial-gradient(circle, var(--input) .55px, transparent .8px) center / 9px 9px; border-radius: 4px; opacity: .5; }
  .size { font: 450 var(--text-label)/1.5 var(--mono); color: var(--muted); }
  @media (prefers-reduced-motion: no-preference) { .output svg { transition: width var(--dur-medium) var(--ease-out); } }
</style>
