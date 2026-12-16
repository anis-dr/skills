<script lang="ts">
  import { ResizableHandle as Handle } from "@ui-sdk/svelte/resizable";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";

  let { label, disabled }: { label: string; disabled?: boolean } = $props();
</script>

<!-- Overlap the seam so the panels still share the full width or height. -->
<Handle aria-label={label} {disabled}
  class="group relative z-10 flex items-center justify-center outline-none data-horizontal:-mx-1.5 data-horizontal:w-3 data-vertical:-my-1.5 data-vertical:h-3 pointer-coarse:data-horizontal:-mx-3 pointer-coarse:data-horizontal:w-6 pointer-coarse:data-vertical:-my-3 pointer-coarse:data-vertical:h-6 data-disabled:opacity-50 touch-none">
  <span aria-hidden="true" class="absolute bg-edge group-data-horizontal:inset-y-0 group-data-horizontal:w-px group-data-vertical:inset-x-0 group-data-vertical:h-px group-data-hovering:bg-input group-data-dragging:bg-primary"></span>
  <span aria-hidden="true" class="relative grid h-8 w-4 shrink-0 place-items-center rounded-compact border border-edge bg-card text-ink-2 shadow-knob group-data-vertical:rotate-90 group-data-hovering:text-foreground group-data-dragging:text-primary group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-1 group-focus-visible:ring-offset-card">
    <GripVertical size={14}/>
  </span>
</Handle>
