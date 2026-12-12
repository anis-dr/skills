<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import PaperPlane from "./PaperPlane.svelte";

  const sample = "Hi June,\n\nHere’s the photo for the cover. I left a little room in the sky for the title.";
  const delay = 10;
  type Phase = "preview" | "draft" | "sending" | "sent";
  let phase = $state<Phase>("preview");
  let attached = $state(false);
  let message = $state(sample);
  let remaining = $state(delay);
  let undoButton: HTMLButtonElement;
  let attachButton: HTMLButtonElement;
  let sendButton: HTMLButtonElement;
  let timer: ReturnType<typeof setInterval> | undefined;
  let deadline = 0;

  const instruction = $derived(
    phase === "preview" ? "Choose Undo to add the missing photo."
    : phase === "draft" ? "This is a demo. No email will be sent."
    : phase === "sending" ? "You have ten seconds to undo."
    : "Demo complete. No email was sent."
  );

  function updateTime() {
    if (phase !== "sending") return;
    const time = Math.max(0, deadline - Date.now());
    remaining = Math.ceil(time / 1000);
    if (!time) {
      clearInterval(timer);
      phase = "sent";
    }
  }

  async function send() {
    if (phase !== "draft") return;
    remaining = delay;
    deadline = Date.now() + delay * 1000;
    phase = "sending";
    timer = setInterval(updateTime, 100);
    await tick();
    undoButton.focus({ preventScroll: true });
  }

  async function bringBack() {
    if (phase === "sent") {
      message = sample;
      attached = false;
      phase = "preview";
      return;
    }
    if (phase === "sending" && Date.now() >= deadline) {
      updateTime();
      return;
    }
    clearInterval(timer);
    phase = "draft";
    await tick();
    (attached ? sendButton : attachButton).focus({ preventScroll: true });
  }

  onDestroy(() => clearInterval(timer));
</script>

<svelte:window onpageshow={updateTime} />
<svelte:document onvisibilitychange={updateTime} />

<figure aria-label="Undo Send demonstration">
  <div class="stage" class:writing={phase === "draft"}>
    <div class="sky"></div>
    <PaperPlane {phase} />

    <div class="letter" inert={phase !== "draft"} role="group" aria-label="Sample draft">
      <div class="address"><span>To</span>June Park</div>
      <div class="subject">Summer issue</div>
      <textarea aria-label="Message" spellcheck="false" bind:value={message}></textarea>
      <div class="actions">
        <button type="button" bind:this={attachButton} class="file" class:attached aria-label={attached ? "Remove sky.webp" : "Attach photo"} onclick={() => (attached = !attached)}>
          {#if attached}
            <span class="thumbnail"></span>
            sky.webp
            <svg viewBox="0 0 16 16" aria-hidden="true" class="remove"><path d="m4 4 8 8m0-8-8 8"/></svg>
          {:else}
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m9.2 7.6-4.7 4.7a3.7 3.7 0 0 0 5.2 5.2l7.1-7.2a5.1 5.1 0 0 0-7.2-7.2l-7 7"/><path d="m7 14.6 7-7a1.65 1.65 0 0 0-2.4-2.3L8.8 8"/></svg>
            Attach photo
          {/if}
        </button>
        <button bind:this={sendButton} class="send" type="button" onclick={send}>
          Send
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"/></svg>
        </button>
      </div>
    </div>

    <div class="receipt" inert={phase === "draft"} class:done={phase === "sent"}>
      <div class="status">
        {#if phase === "preview"}
          <svg class="mail" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2.7" y="5.1" width="18.6" height="13.8" rx="3"/>
            <path d="m3.8 6.5 6.7 5.1a2.48 2.48 0 0 0 3 0l6.7-5.1"/>
          </svg>
        {:else if phase === "sending"}
          <span class="clock" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" stroke-opacity=".18"/>
              <circle class="arc" cx="12" cy="12" r="10" pathLength="1" stroke-dasharray="1" style:animation-duration={delay + "s"} style:stroke-dashoffset={1 - remaining / delay} />
            </svg>
            <span class="digits" class:double={remaining === 10}>{remaining}</span>
          </span>
        {:else}
          <svg class="check" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5"/>
            <path d="m8 12.1 2.8 2.7 5.5-5.6" />
          </svg>
        {/if}
        {phase === "sent" ? "Message sent" : "Sending message"}
      </div>
      <button type="button" class="undo" bind:this={undoButton} onclick={bringBack}>
        {#if phase === "sent"}
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.4 8a7 7 0 1 1 .5 5.2M3.4 3.6V8h4.4"/></svg>
          Try again
        {:else}
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4 2.9 8 7 12M3 8h9.1a4 4 0 0 1 0 8H9"/></svg>
          Undo
        {/if}
      </button>
    </div>
  </div>
  <figcaption aria-live="polite" aria-atomic="true">
    {instruction}
    <span class="visually-hidden">{phase === "draft" ? (attached ? "Photo attached." : "No photo attached.") : ""}</span>
  </figcaption>
</figure>

<style>
  /* sky.webp is an original generated background. */
  figure {
    --sky: url("./sky.webp?inline");
    --accent: light-dark(#075ed9, #84bcff);
    --text: light-dark(#21262e, #f1f3f7);
    --subtle: light-dark(#5c6675, #aab4c3);
    --panel: light-dark(rgb(255 255 255 / 94%), rgb(25 30 40 / 93%));
    --shadow: 0 20px 52px -12px #06265240, 0 4px 10px -3px #05224929, 0 0 0 .5px #10213e1a, inset 0 .75px 0 #ffffff4d;
    --quick: cubic-bezier(.2,.72,.22,1);
    margin: clamp(26px, 4.6vw, 40px) 0 0;
    padding: 0;
    background: transparent;
    border: 0;
    overflow: visible;
    color: var(--text);
  }
  .stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    position: relative;
    isolation: isolate;
    place-items: center;
    /* The plane extends beyond the frame. Focusing a control must never scroll the scene. */
    overflow: clip;
    border-radius: 18px;
    min-height: 364px;
    aspect-ratio: 2.04;
    width: 100%;
    padding: 25px;
    background-color: #82bbe8;
  }
  .sky, .stage::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .sky {
    background: var(--sky) 50% 58% / cover no-repeat;
    transition: transform 550ms var(--quick);
  }
  .sky::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(163deg,light-dark(transparent,#04153b87),light-dark(transparent,#00276c36));
  }
  .writing .sky { transform: scale(1.05); }
  .stage::after { content: ""; border-radius: inherit; box-shadow: inset 0 0 0 1px rgb(9 33 77 / 6%); }
  button {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 40px;
    padding: 0 12px;
    border: 0;
    cursor: pointer;
    border-radius: 10px;
    letter-spacing: -.014em;
    font-size: 15px;
    line-height: 1.22;
    font-weight: 530;
    color: inherit;
    transition: transform .16s var(--quick), background-color .16s ease;
    touch-action: manipulation;
  }
  button:active { transform: scale(.96); }
  button:focus-visible, textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
  svg { height: 18px; width: 18px; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
  .letter, .receipt {
    background-color: var(--panel);
    backdrop-filter: blur(18px) saturate(1.3);
    box-shadow: var(--shadow);
  }
  .receipt {
    position: absolute;
    bottom: 13%;
    max-width: calc(100% - 32px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 9px 8px 19px;
    gap: 24px;
    font-size: 15px;
    font-weight: 495;
    letter-spacing: -.015em;
    border-radius: 17px;
  }
  .receipt.done { bottom: 50%; transform: translateY(50%); }
  .receipt[inert], .letter[inert] { opacity: 0; pointer-events: none; }
  .status { display: flex; align-items: center; gap: 10px; }
  .status svg, .clock { width: 22px; height: 22px; flex: none; }
  .mail { color: var(--subtle); }
  .clock { display: grid; place-items: center; position: relative; }
  .clock svg { position: absolute; inset: 0; transform: rotate(-90deg); stroke: var(--accent); }
  .digits {
    font-size: 10px;
    line-height: 1;
    font-weight: 550;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0;
    text-box: trim-both cap alphabetic;
  }
  .digits.double {
    font-variant-numeric: proportional-nums;
    letter-spacing: -.025em;
    padding-inline-end: .05em;
  }
  .check { color: light-dark(#137950,#74d4a9); }
  .undo { background: color-mix(in srgb, var(--accent) 8%, transparent); color: var(--accent); font-weight: 590; }
  .undo svg { stroke-width: 1.85; }
  .letter {
    position: relative;
    width: min(100%, 456px);
    padding: 8px 22px 17px;
    border-radius: 18px;
    box-shadow: 0 32px 60px -12px #05224833, var(--shadow);
    font-size: 15px;
    line-height: 1.45;
    letter-spacing: -.013em;
  }
  .address, .subject {
    display: flex;
    align-items: center;
    gap: 14px;
    padding-block: 11px;
    border-bottom: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  }
  .address span { color: var(--subtle); }
  .subject { font-weight: 600; }
  textarea {
    box-sizing: border-box;
    margin: 13px -3px 15px;
    padding: 3px;
    width: calc(100% + 6px);
    height: 7.7em;
    display: block;
    resize: none;
    font: inherit;
    line-height: 1.45;
    background: none;
    border-radius: 5px;
  }
  .actions { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
  .file { font-size: 14px; color: var(--subtle); padding-inline: 7px; margin-left: -7px; }
  .attached { color: var(--text); background: var(--tint); }
  .thumbnail { display: block; width: 31px; aspect-ratio: 1.32; background: var(--sky) 80% 50% / cover; border-radius: 4px; }
  .remove { height: 15px; width: 15px; color: var(--subtle); }
  .send { color: #fff; background: #1363d8; padding-left: 17px; gap: 8px; box-shadow: inset 0 1px 0 #ffffff40, 0 1px 3px #0857bb40; }
  .send svg { width: 16px; height: 16px; }
  figcaption { text-align: center; text-wrap: balance; margin: 14px 0 0; color: var(--muted); font-size: 14px; letter-spacing: -.008em; }
  @media (pointer: coarse) { button { min-height: 44px; } }
  @media (hover: hover) {
    .undo:hover { background: color-mix(in srgb, var(--accent) 15%, transparent); }
    .file:hover { background: var(--tint); color: var(--text); }
    .send:hover { background: #0357ca; }
  }
  @media (max-width: 560px) {
    .stage { aspect-ratio: auto; min-height: 362px; padding: 17px 13px; border-radius: 14px; }
    .sky { background-position: 62% center; }
    .receipt { gap: 14px; padding: 7px 7px 7px 14px; font-size: 14px; border-radius: 15px; }
    .status { gap: 8px; }
    .undo { font-size: 14px; gap: 5px; padding-inline: 10px; }
    .letter { font-size: 14px; padding: 4px 16px 14px; border-radius: 15px; }
    textarea { font-size: 16px; height: 8em; }
    .actions button { min-height: 44px; }
    figcaption { margin: 12px auto 0; font-size: 13px; }
  }
  @media (max-width: 359px) {
    .stage { min-height: 382px; padding-inline: 10px; }
    .letter { padding-inline: 13px; }
    .status, .receipt { gap: 6px; }
    .receipt { font-size: 13px; }
    .undo, .file, .send { padding-inline: 7px; font-size: 13px; }
    .thumbnail { width: 24px; }
    textarea { height: 9.2em; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .letter { transition: opacity .24s .19s ease, transform .46s .15s var(--quick); }
    .letter[inert] {
      transform: translate(-3%, 5%) rotate(-3deg) scale(.77);
      transition: opacity .18s .05s ease, transform .27s cubic-bezier(.52,0,.68,.5);
    }
    .receipt {
      transition: opacity .22s .16s ease, translate .34s .16s var(--quick),
                  bottom .48s var(--quick), transform .48s var(--quick);
    }
    .receipt.done { transition-delay: .25s; }
    .receipt[inert] { translate: 0 7px; transition: opacity .14s ease, translate .15s var(--quick); }
    .arc { animation: countdown linear forwards; }
    .thumbnail { animation: reveal .22s var(--quick) backwards; }
  }
  @keyframes countdown { from {stroke-dashoffset: 0;} to {stroke-dashoffset: 1;} }
  @keyframes reveal { from { opacity: 0; translate: 0 8px; } }
  @media (prefers-reduced-motion: reduce) {
    .sky, button { transition: none; }
    .writing .sky { transform: none; }
  }
  @media (scripting: none), print {
    .receipt, .letter, figcaption { display: none; }
    .stage { print-color-adjust: exact; }
  }
</style>
