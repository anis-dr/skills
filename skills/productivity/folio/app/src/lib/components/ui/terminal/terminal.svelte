<script lang="ts">
  import { tick } from "svelte";
  import Eraser from "@lucide/svelte/icons/eraser";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import { Frame } from "../frame";

  type Command = { command: string; output: string | (() => string) };
  type Entry = { command: string; output: string; error?: boolean };

  let { commands, prompt = "$", label = "Terminal", initial }: {
    commands: readonly Command[]; prompt?: string; label?: string; initial?: string;
  } = $props();

  let log = $state<Entry[]>([]);
  let history = $state<string[]>([]);
  let cursor = 0;
  let draft = "";
  let input = $state("");
  let output: HTMLDivElement;
  const start = $derived(commands.find(c => c.command === initial));
  const read = (c: Command) => typeof c.output === "function" ? c.output() : c.output;

  async function run(line: string) {
    const command = line.trim();
    if (!command) return;
    if (!history.length && start) log = [{ command: start.command, output: read(start) }];
    history = [...history.slice(-49), command];
    cursor = history.length;
    draft = input = "";
    if (command === "clear") {
      log = [];
      return;
    }
    const item = commands.find(c => c.command === command);
    const help = command === "help";
    const result = help ? [...commands.map(c => c.command), "clear"].join("\n")
      : item ? read(item) : "Unknown command. Type help for the list.";
    log = [...log.slice(-49), { command, output: result, error: !item && !help }];
    await tick();
    output.scrollTop = output.scrollHeight;
  }

  function key(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      if (cursor === history.length) draft = input;
      cursor = Math.max(0, Math.min(history.length, cursor + (event.key === "ArrowUp" ? -1 : 1)));
      input = history[cursor] ?? draft;
    } else if (event.key === "Tab" && input && !event.shiftKey) {
      const matches = commands.filter(c => c.command.startsWith(input));
      if (matches.length === 1 && input !== matches[0].command) {
        event.preventDefault();
        input = matches[0].command;
      }
    }
  }
</script>

<div data-slot="terminal">
  <Frame inset={false} {label}>
    {#snippet header()}
      <div class="top">
        <strong>{label}</strong><span>Simulation</span>
        <button type="button" class="clear" aria-label="Clear terminal" title="Clear terminal" onclick={() => run("clear")}><Eraser size={15}/></button>
      </div>
    {/snippet}
    <div class="shell">
      <div class="output" bind:this={output} role="log">
        {#if !history.length && start}
          <div class="entry"><div><b>{prompt}</b>{start.command}</div><div class="result">{read(start)}</div></div>
        {/if}
        {#each log as entry}
          <div class="entry"><div><b>{prompt}</b>{entry.command}</div><div class="result" class:error={entry.error}>{entry.output}</div></div>
        {/each}
      </div>
      <form onsubmit={e => { e.preventDefault(); run(input); }}>
        <b>{prompt}</b>
        <input bind:value={input} onkeydown={key} placeholder="Type a command" aria-label="Command" autocomplete="off" autocapitalize="off" spellcheck="false"/>
        <button type="submit" aria-label="Run command" disabled={!input.trim()}><ArrowUp size={15}/></button>
      </form>
    </div>
    {#snippet footer()}
      <div class="commands">
        {#each commands as c}
          <button type="button" onclick={() => run(c.command)}>{c.command}</button>
        {/each}
      </div>
      <div class="transcript">
        {#each commands as command}
          {#if command !== start}<div>{prompt} {command.command}<br/>{read(command)}</div>{/if}
        {/each}
      </div>
    {/snippet}
  </Frame>
</div>

<style>
  [data-slot="terminal"] { border-radius: var(--radius); }
  .top, form, .commands { display: flex; align-items: center; }
  .top { justify-content: space-between; color: var(--muted); font-size: var(--text-caption); }
  .top strong { margin-right: auto; font-weight: 550; color: var(--ink-2); font-size: var(--text-label); }
  .shell, .commands, .transcript { font: 400 var(--text-label)/1.6 var(--mono); overflow-wrap: anywhere; }
  .shell { padding: 16px var(--panel-inset) 10px; }
  .output { max-height: 16em; min-height: 4.8em; overflow: auto; overscroll-behavior: contain; white-space: pre-wrap; }
  .entry + .entry { margin-top: 12px; }
  .result { color: var(--muted); }
  .error { color: var(--red); }
  b { color: var(--green); margin-right: 10px; }
  form { border-top: 1px solid var(--line); margin-top: 12px; padding-top: 9px; }
  input { width: 0; flex: 1; outline: none; background: transparent; caret-color: var(--blue); min-height: 32px; }
  input::placeholder { color: var(--muted); }
  button { cursor: pointer; border-radius: 7px; padding: 4px 9px; }
  form button { background: var(--ink); padding: 6px; color: var(--paper); }
  form button:disabled { background: var(--grey-bg); color: var(--muted); cursor: default; }
  .commands { gap: 6px; flex-wrap: wrap; font-size: var(--text-caption); }
  .commands button { border: 1px solid var(--line); background: var(--paper); }
  .commands button:hover { color: var(--blue); border-color: var(--blue); }
  .clear { margin-left: 8px; padding: 5px; }
  .clear:hover { color: var(--ink); background: var(--tint); }
  .transcript { display: none; white-space: pre-wrap; }
  @media (scripting: none), print {
    form, .commands, .clear, .shell:has(.output:empty) { display: none; }
    .output { max-height: none; }
    .transcript { display: grid; gap: 12px; }
  }
</style>
