<script lang="ts">
  import Download from "@lucide/svelte/icons/download";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import { contrastRatio, parseColor } from "@ui-sdk/svelte/color";
  import { Button } from "$ui/button";
  import { ColorPicker } from "$ui/color-picker";
  import { ImageCropper, cropImage, type ImageCrop } from "$ui/image-cropper";
  import { Input } from "$ui/input";
  import { Label } from "$ui/label";
  import { Resizable, ResizableHandle, ResizablePanel } from "$ui/resizable";
  import alpine from "../showcase/alpine.webp?inline";

  const width = 1200;
  const height = 800;
  const origin = { x: 176, y: 82, width: 1440, height: 720 };
  const presets = [
    { label: "Cream", value: "#fae9c8" },
    { label: "Peach", value: "#f4a17f" },
    { label: "Cable car red", value: "#c7442e" },
    { label: "Glacier blue", value: "#9dbcca" },
    { label: "Twilight", value: "#16435a" },
    { label: "Ink", value: "#14232c" },
  ] as const;
  const message = "Wish you were here";
  const id = $props.id();

  let layout = $state([75, 25]);
  let crop = $state<ImageCrop>(origin);
  let paper = $state<string>(presets[0].value);
  let greeting = $state(message);
  let strip: HTMLCanvasElement;
  let saving = $state(false);
  let failed = $state(false);
  const photoHeight = $derived(Math.round(height * layout[0] / 100));
  const stripHeight = $derived(height - photoHeight);

  function reset() {
    crop = origin;
    layout = [75, 25];
    paper = presets[0].value;
    greeting = message;
    failed = false;
  }

  $effect(() => {
    const ctx = strip.getContext("2d")!;
    const middle = stripHeight / 2;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, stripHeight);
    const background = parseColor(paper)!;
    const ink = contrastRatio(background, parseColor("#14232c")!) >= 4.5
      ? "#14232c" : contrastRatio(background, parseColor("white")!) >= 4.5 ? "white" : "black";
    ctx.fillStyle = ctx.strokeStyle = ink;
    ctx.font = "italic 100px Georgia, serif";
    // Fit the line into the 820 pixels to the left of the postmark.
    const size = Math.min(middle, 106, 100 * 820 / Math.max(1, ctx.measureText(greeting).width));
    ctx.font = "italic " + size + "px Georgia, serif";
    ctx.textBaseline = "middle";
    ctx.fillText(greeting, 54, middle);

    // The postmark and greeting share one canvas, including in the downloaded print.
    ctx.save();
    ctx.translate(1075, middle);
    ctx.rotate(-0.13);
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.arc(0, 0, 59, 0, Math.PI * 2);
    ctx.moveTo(51, 0);
    ctx.arc(0, 0, 51, 0, Math.PI * 2);
    ctx.moveTo(-39, 16);
    ctx.lineTo(-9, -23);
    ctx.lineTo(6, -3);
    ctx.lineTo(18, -16);
    ctx.lineTo(39, 16);
    ctx.closePath();
    ctx.stroke();
    for (let y = -21; y <= 21; y += 14) {
      ctx.beginPath();
      ctx.moveTo(-126, y);
      ctx.bezierCurveTo(-107, y - 16, -84, y + 16, -65, y);
      ctx.stroke();
    }
    ctx.restore();
  });

  async function download() {
    saving = true;
    failed = false;
    try {
      const print = document.createElement("canvas");
      print.width = width;
      print.height = height;
      const ctx = print.getContext("2d")!;
      ctx.drawImage(strip, 0, photoHeight);
      const image = await cropImage(alpine, crop, { width, height: photoHeight });
      const bitmap = await createImageBitmap(image);
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const link = document.createElement("a");
      link.download = "alpine-postcard.png";
      link.href = print.toDataURL("image/png");
      link.click();
    } catch {
      failed = true;
    } finally {
      saving = false;
    }
  }
</script>

<div class="studio">
  <ImageCropper src={alpine} alt="A red cable car above a snowy valley at sunset"
    label="Frame the cable car" mode="frame" aspectRatio={width / photoHeight} maxZoom={3} bind:crop>
    {#snippet wrap(viewport)}
      <Resizable orientation="vertical" bind:layout class="aspect-3/2 w-full overflow-hidden bg-card shadow-overlay">
        <ResizablePanel defaultSize={75} minSize={55} class="overflow-hidden">
          {@render viewport()}
        </ResizablePanel>
        <ResizableHandle label="Resize the photo"/>
        <ResizablePanel defaultSize={25} minSize={20}>
          <canvas bind:this={strip} {width} height={stripHeight} class="size-full"
            role="img" aria-label={"Mountain postmark on " + paper + " paper. " + greeting}></canvas>
        </ResizablePanel>
      </Resizable>
    {/snippet}
    {#snippet actions()}
      <Button variant="ghost" size="lg" onclick={reset}><RotateCcw/>Reset</Button>
    {/snippet}
  </ImageCropper>
  <div class="flex min-w-0 flex-col gap-5">
    <div class="grid gap-2">
      <Label for={id}>Greeting</Label>
      <Input {id} class="h-9" bind:value={greeting} maxlength={30}/>
    </div>
    <ColorPicker label="Paper color" {presets} bind:value={() => paper, value => paper = value.slice(0, 7)}/>
    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
      <span class="text-xs text-muted-foreground">1,200 × 800 px</span>
      <Button size="lg" disabled={saving} onclick={download}><Download/>Save PNG</Button>
    </div>
    {#if failed}
      <span role="alert" class="text-sm text-danger">Couldn’t save the postcard. Please try again.</span>
    {/if}
  </div>
</div>

<style>
  .studio {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 16rem;
    gap: clamp(24px, 4cqi, 44px);
  }
  @container (max-width: 740px) {
    .studio { grid-template-columns: minmax(0, 1fr); }
  }
</style>
