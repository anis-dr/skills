<script lang="ts">
  import "katex/dist/katex.min.css";
  import { typeset } from "./render";

  let { tex, inline = false }: { tex: string; inline?: boolean } = $props();
  const markup = $derived(typeset(tex, !inline));
</script>

<span data-slot="equation">{@html markup}</span>
