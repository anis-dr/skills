# Diagrams

A fenced block with the language `d2` renders with TALA and inlines as SVG. Adding `#fig:<name>` after `d2` (letters, digits, `-` and `_`) gives the diagram an `id` and auto-numbers it (`Figure 1`, `Figure 2`, ...) in document order so prose can link to it with `[@fig:<name>]`. An italic-only paragraph immediately after the closing fence becomes its `<figcaption>`. Both the label and the caption are optional.

Custom inline SVGs, animated SVGs, Canvas and interactive Svelte visuals are first-class alternatives when a D2 box-and-arrow layout is not the clearest medium. Style them with Tailwind's mapped house tokens or the house CSS variables so they work in both light and dark modes, and align them to the reading column by default. Use `width: wide` when the whole page needs a `1040px` column. A figure that needs extra room can use the wider span while the surrounding text keeps its measure.

````markdown
[@fig:order] shows the write and its confirmation.

```d2 #fig:order
direction: right
api: "acme-api" {class: part}
db: "Orders" {class: store}
api -> db: "writes the order"
db -> api: "confirms" {class: back}
```

*How acme-api stores an order*
````

Renders as `<figure class="diagram" id="fig-order">`, holding the inline SVG and a `<figcaption>` that starts with `<span class="fig-num">Figure 1</span>`. The reference renders as `<a class="xref" href="#fig-order">Figure 1</a>`. The SVG shows at its natural width and shrinks to fit the page. Below 720 px wide it keeps at least 600 px and scrolls sideways, so labels stay legible.

The build prepends `assets/house.d2` to every block, so a block must not declare `classes`, and declares `vars` only for its key (see [Key and read steps](#key-and-read-steps)). The house file sets `direction: right`, so diagrams read left to right unless a block sets its own `direction`. It defines these classes:

| Class | Use it for | Look |
|---|---|---|
| `person` | A human role | Person shape, blue |
| `part` | A component, step or file | White box |
| `store` | A database, file store or folder | Cylinder, red outline |
| `provider` | An outside service or tool | Grey box |
| `replace` | The thing being replaced | Red dashed box |
| `group` | A container that groups nodes | Light box with a bold label |
| `back` | A reply or optional edge | Dashed line |

Labels are plain strings. Write a line break as `\n`. A `|md` label fails the build.

### Icons and logos

Open the [searchable catalog](../assets/cookbook/icons.html) to filter by set or search for a service, a resource or a concept. Pick a mark to copy its name, a D2 node or a Svelte snippet. The [cookbook source](../assets/cookbook/icons.svx) shows a working upload diagram.

Choose the level of detail the reader needs. An overview of providers can use `aws:s3`. A policy that grants access to one bucket should name that bucket and use `aws:s3-bucket`. For a single file, use `aws:s3-object` or a filename. Label the internal API in plain text. A second logo rarely helps someone follow the write.

| Set | Examples |
|---|---|
| AWS | `aws:s3`, `aws:lambda`, `aws:sqs`, `aws:sqs-message`, `aws:dynamodb` |
| Google Cloud | `gcp:cloud-run`, `gcp:bigquery` |
| Azure | `azure:function-apps`, `azure:storage-accounts` |
| Kubernetes | `k8s:pod`, `k8s:deployment` |
| Products | `tech:convex`, `tech:postgresql`, `tech:vercel`, `tech:supabase` |
| General concepts | `lucide:server`, `lucide:file-image`, `lucide:database` |

**In D2**, use a standalone symbol when its silhouette identifies the service. Keep the label outside the image so it stays legible. Give icons of the same kind the same size.

```d2
api: "API" {class: part}
originals: "Originals" {
  shape: image
  icon: aws:s3-bucket
  width: 60
  height: 60
  label.near: outside-bottom-center
}
api -> originals: "PUT"
```

When the box already conveys a role, keep it. Set `icon.near` and `label.near` together for a horizontal layout. Read steps still target the node ID. Keys still match the house class.

```d2
hosting: "Vercel" {
  class: provider
  icon: tech:vercel
  icon.near: center-left
  label.near: center-right
}
```

For a supplied logo, keep the file beside the document and write `icon: ./logo.svg` inside the node. PNG, JPEG and WebP also work. Use a local copy for a diagram that must rebuild offline.

**In Svelte**, import only the marks the component can show. Set `label` on a standalone mark. Omit it when the name is already alongside. For a changing icon, import the alternatives up front and choose between them in the component.

```svelte
<script>
  import { Icon } from "$ui/icon";
  import database from "$icons/tech:convex";
  import server from "$icons/lucide:server";
</script>

<Icon icon={database} size={32} label="Convex" />
<Icon icon={server} size={20} /> Upload API
```

**Color and scale.** Use brand color where quick recognition matters. For a quieter group of marks, choose **Mono** when the provider supplies that variant, e.g. `tech:convex:mono`. Lucide already follows the surrounding text in Svelte. Check both themes and the actual phone size. Keep a plain label when the detail disappears.

Folio resolves these names from [theSVG](https://github.com/glincker/thesvg) and [Lucide](https://lucide.dev/) at build time. After the app dependencies are installed the catalog needs no network. The short names are specific to Folio. A regular document embeds only the requested icons and their theme variants. Only the catalog imports `$icons/catalog`. For publication, check the terms for the selected artwork and preserve the original brand colors and credits where required.

### Key and read steps

A diagram can carry two reading aids. Both are optional, and either one can stand alone.

- **Key**: a short legend, opened from a Key button beside the caption. Each entry is one symbol from the diagram and a name of 1 to 4 words. Pointing at an entry lights every part of the diagram drawn the same way and dims the rest.
- **Read steps**: a walkthrough, opened from a Read button. Each step is one short sentence and lights the nodes and arrows it names.

Both need JavaScript, so a diagram with either one makes the page hydrate, like a multi-file diff. Without JavaScript the diagram and its caption show as usual, and nothing lights up.

The key is d2's own `vars: { d2-legend: { ... } }` block, inside the `d2` fence. It is the only `vars` a block may declare. Each node in it takes a house class, and each edge takes the style of the arrows it explains. Every node in the block is an entry, including a node that an edge creates by naming it, so an edge connects two entries of the key, or one entry to itself (`u -> u`) when the key lists a single box.

| Entry | Lights in the diagram | Example |
|---|---|---|
| Node | Every node with the same house class | `s: "Service" {class: part}` |
| Edge | Every arrow with the same colour and the same dashing | `t -> s: "Reply" {class: back}` |

The build cuts the block out of the diagram, so d2 draws no Legend box of its own. It renders the block on its own with d2 and takes each symbol from that drawing, so a swatch looks exactly like the diagram, in light and dark. Put in only the symbols a reader needs explained. In the prose, name a box by its label, such as "the box Orders", never by its colour.

Read steps go in a separate ` ```read #fig:<name> ` fence for the figure with that label. It can sit anywhere in the document; right after the caption is easiest to maintain. It renders nothing in place. Each line is one step, in the order of the story:

```text
<id>, <id>, ...: One short sentence.
```

An id is any node or edge of the diagram, written as in the `d2` block: `api`, a node in a container `known.sent`, the container `known`, or an edge `api -> db`. An edge id lights every edge from the first node to the second. A step's sentence has at most 20 words.

````markdown
```d2 #fig:order
direction: right
api: "acme-api" {class: part}
db: "Orders" {class: store}
api -> db: "writes the order"
db -> api: "confirms" {class: back}

vars: {
  d2-legend: {
    s: "Service" {class: part}
    t: "Table" {class: store}
    s -> t: "Request"
    t -> s: "Reply" {class: back}
  }
}
```

*How acme-api stores an order*

```read #fig:order
api, api -> db, db: acme-api writes the order to the Orders table.
db -> api: The table confirms the write.
```
````

See the [release example](../assets/showcase/publish.svx) for a walkthrough with no legend.
