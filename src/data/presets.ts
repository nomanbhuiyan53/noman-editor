import type { SampleImageAsset } from '../components/editor/types';

export const SAMPLE_IMAGE_GALLERY: SampleImageAsset[] = [
  {
    id: 'workspace',
    title: 'Architectural Studio Desk',
    caption: 'Natural daylight falling across an architectural drafting and writing workspace.',
    alt: 'Minimalist architectural studio desk with laptop, linen notebook, and espresso cup in morning window light',
    src: '/src/assets/images/sample_editorial_workspace_1797155216922.jpg',
    category: 'Editorial',
  },
  {
    id: 'camera',
    title: 'Rangefinder & Type Specimens',
    caption: 'Classic mechanical optics paired with printed Caslon typography sheets on neutral stone.',
    alt: 'Black mechanical rangefinder camera resting next to printed typography specimen sheets',
    src: '/src/assets/images/sample_studio_camera_1797155219601.jpg',
    category: 'Photography',
  },
  {
    id: 'hardware',
    title: 'Modular Aluminum Controller',
    caption: 'Precision milled brushed aluminum interface showing tactile encoder tolerances.',
    alt: 'Brushed aluminum modular audio controller with precision rotary dials on gray studio surface',
    src: '/src/assets/images/sample_hardware_architecture_1797155219330.jpg',
    category: 'Industrial',
  },
];

export interface DocumentPreset {
  id: string;
  label: string;
  description: string;
  html: string;
}

export const DOCUMENT_PRESETS: DocumentPreset[] = [
  {
    id: 'editorial',
    label: 'Editorial Showcase',
    description: 'Full-featured showcase with dynamic resizable images, tables, callouts, checklists, and code.',
    html: `
<h1>Designing Reusable Authoring Interfaces</h1>
<p>Modern web applications—from editorial CMS platforms to engineering handbooks—deserve a rich text editor that feels effortless on day one and scales cleanly into any React codebase. Try clicking any image below to <strong>drag-resize</strong>, <strong>crop</strong>, <strong>re-align</strong>, or edit its caption directly on the canvas.</p>

<figure data-type="dynamic-image" data-align="center" data-width="88%" data-radius="md" data-border="false" data-caption="Natural morning light across an architectural drafting studio — click this image to resize, crop, or change alignment.">
  <img src="/src/assets/images/sample_editorial_workspace_1797155216922.jpg" alt="Minimalist architectural studio desk with laptop, linen notebook, and espresso cup in morning window light" title="Studio Workspace" />
  <figcaption>Natural morning light across an architectural drafting studio — click this image to resize, crop, or change alignment.</figcaption>
</figure>

<h2>Dynamic Media &amp; Inline Typography</h2>
<p>Unlike rigid markdown inputs, a structured document model lets writers combine <mark style="background-color: #FEF08A">highlighted key passages</mark>, <em>editorial emphasis</em>, <u>underlined citations</u>, mathematical notation like H<sub>2</sub>O or E = mc<sup>2</sup>, and floated imagery that wraps prose gracefully.</p>

<figure data-type="dynamic-image" data-align="right" data-width="46%" data-radius="md" data-border="true" data-caption="Floated media wraps surrounding text automatically.">
  <img src="/src/assets/images/sample_studio_camera_1797155219601.jpg" alt="Black mechanical rangefinder camera resting next to printed typography specimen sheets" title="Optics & Type" />
  <figcaption>Floated media wraps surrounding text automatically.</figcaption>
</figure>

<p>Because ScribeKit separates its document schema from host app state, you can plug in your own <code>onImageUpload</code> handler to upload cropped or dropped files directly to S3, Cloudinary, Firebase Storage, or a custom REST endpoint. Drag an image file directly from your desktop onto this page, or paste a screenshot with <code>Ctrl/Cmd + V</code> to see the live upload pipeline in action.</p>

<p>Type <code>/</code> on any empty line to open the keyboard slash command palette, select any phrase to trigger the inline bubble menu, or press <code>Ctrl/Cmd + F</code> to run live Find &amp; Replace across the entire manuscript.</p>

<div data-type="callout" data-variant="tip">
  <p><strong>Pro Tip:</strong> Open the right-side Playground Props rail to test Compact or Minimal toolbars, toggle Read-Only mode, simulate slow cloud uploads, and copy the auto-generated React integration snippet for your project.</p>
</div>

<h2>Structured Tables &amp; Action Checklists</h2>
<p>Click inside any table cell below to reveal the contextual table toolbar for inserting rows/columns, merging cells, toggling headers, and applying cell shading.</p>

<table>
  <tbody>
    <tr>
      <th><p>Capability</p></th>
      <th><p>Supported Workflows</p></th>
      <th><p>Export Fidelity</p></th>
    </tr>
    <tr>
      <td><p><strong>Dynamic Images</strong></p></td>
      <td><p>Upload, URL, Drag-Drop, Paste, Resize, Crop, Align &amp; Captions</p></td>
      <td><p>HTML, MD, JSON, PDF</p></td>
    </tr>
    <tr>
      <td><p><strong>Typography</strong></p></td>
      <td><p>H1–H6, Fonts, Sizes, Line Height, Colors, Highlights, Sub/Sup</p></td>
      <td><p>Sanitized Semantic HTML</p></td>
    </tr>
    <tr>
      <td><p><strong>Power Authoring</strong></p></td>
      <td><p>Slash Commands, Bubble Menu, Find &amp; Replace, Outline Nav</p></td>
      <td><p>Full Undo/Redo History</p></td>
    </tr>
  </tbody>
</table>

<h3>Pre-Launch Integration Checklist</h3>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked" /><span></span></label><div><p>Wire <code>onChange</code> callback to persist sanitized HTML or ProseMirror JSON</p></div></li>
  <li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked" /><span></span></label><div><p>Connect custom <code>onImageUpload</code> adapter for cloud media storage</p></div></li>
  <li data-type="taskItem" data-checked="false"><label><input type="checkbox" /><span></span></label><div><p>Test clean pagination using the Print / Export PDF action</p></div></li>
</ul>

<h2>Drop-In React Integration</h2>
<pre><code class="language-typescript">import { ProRichTextEditor } from './components/editor';

export function ArticleComposer() {
  async function uploadToStorage(file: File): Promise&lt;string&gt; {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/media', { method: 'POST', body: form });
    const { url } = await res.json();
    return url;
  }

  return (
    &lt;ProRichTextEditor
      toolbarMode="full"
      onImageUpload={uploadToStorage}
      onChange={(html) =&gt; console.log('Updated HTML length:', html.length)}
    /&gt;
  );
}</code></pre>

<details data-type="toggle-block" data-title="Keyboard Shortcuts Reference">
  <p><strong>Formatting:</strong> Ctrl/Cmd+B (Bold), Ctrl/Cmd+I (Italic), Ctrl/Cmd+U (Underline), Ctrl/Cmd+Shift+X (Strike), Ctrl/Cmd+E (Inline Code).</p>
  <p><strong>Navigation &amp; Tools:</strong> Type <code>/</code> for Slash Commands, <code>Ctrl/Cmd+F</code> for Find &amp; Replace, <code>Tab</code> / <code>Shift+Tab</code> for Indentation.</p>
</details>

<blockquote>
  <p>“Good authoring tools disappear beneath the writer’s hands—until the exact moment precision formatting, visual framing, or clean structured export is needed.”</p>
</blockquote>
`.trim(),
  },
  {
    id: 'technical',
    label: 'Hardware Spec',
    description: 'Engineering specification with hardware photography, tables, callouts, and code.',
    html: `
<h1>Modular Audio Controller — Hardware Specification</h1>
<p>Engineering dossier documenting the enclosure tolerances, rotary encoder telemetry, and firmware update pipeline for the Series 4 studio controller.</p>

<figure data-type="dynamic-image" data-align="full" data-width="100%" data-radius="md" data-border="false" data-caption="CNC-milled 6061-T6 aluminum chassis with knurled solid stainless rotary encoders.">
  <img src="/src/assets/images/sample_hardware_architecture_1797155219330.jpg" alt="Brushed aluminum modular audio controller with precision rotary dials on gray studio surface" title="Series 4 Controller" />
  <figcaption>CNC-milled 6061-T6 aluminum chassis with knurled solid stainless rotary encoders.</figcaption>
</figure>

<h2>Electrical &amp; Mechanical Tolerances</h2>
<table>
  <tbody>
    <tr>
      <th><p>Subsystem</p></th>
      <th><p>Nominal Value</p></th>
      <th><p>Tolerance</p></th>
      <th><p>Verification</p></th>
    </tr>
    <tr>
      <td><p>DAC Dynamic Range</p></td>
      <td><p>124 dB A-weighted</p></td>
      <td><p>±0.8 dB</p></td>
      <td><p>APx555 Bench</p></td>
    </tr>
    <tr>
      <td><p>Encoder Detent Torque</p></td>
      <td><p>42 gf·cm</p></td>
      <td><p>±5%</p></td>
      <td><p>100k Cycle Rig</p></td>
    </tr>
    <tr>
      <td><p>Chassis Wall Thickness</p></td>
      <td><p>3.20 mm</p></td>
      <td><p>±0.05 mm</p></td>
      <td><p>CMM Scan</p></td>
    </tr>
  </tbody>
</table>

<div data-type="callout" data-variant="warning">
  <p><strong>ESD Handling Notice:</strong> Always ground the mainboard test harness prior to flashing bootloader revision 2.4 over USB-C DFU.</p>
</div>

<h2>Firmware Telemetry Frame</h2>
<pre><code class="language-json">{
  "device": "series4-controller",
  "sampleRateHz": 96000,
  "channels": 8,
  "latencyMs": 1.42,
  "thermalStatus": "nominal"
}</code></pre>
`.trim(),
  },
  {
    id: 'changelog',
    label: 'Release Notes',
    description: 'Clean product release note template with highlights and task milestones.',
    html: `
<h1>Platform Release Notes — Autumn Update</h1>
<p>This release introduces a completely redesigned media pipeline, instant Markdown/JSON exports, and WCAG AA dual-theme contrast across every workspace view.</p>

<div data-type="callout" data-variant="info">
  <p><strong>Zero Breaking Changes:</strong> Existing HTML documents stored in your database will load and serialize cleanly without migration scripts.</p>
</div>

<h2>What Shipped</h2>
<ul>
  <li><strong>Interactive Image Crop Studio:</strong> Crop with locked aspect ratios, rotate in 90° increments, and flip horizontally or vertically directly inside the editor.</li>
  <li><strong>Contextual Table Controls:</strong> Merge and split cells, shade backgrounds, and adjust column structure with one click.</li>
  <li><strong>Find &amp; Replace:</strong> Fast match highlighting with case-sensitivity and atomic undo support.</li>
</ul>

<h2>Upcoming Rollout</h2>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked" /><span></span></label><div><p>Publish reusable component API documentation</p></div></li>
  <li data-type="taskItem" data-checked="false"><label><input type="checkbox" /><span></span></label><div><p>Enable optional webhook sync for media CDN purging</p></div></li>
</ul>
`.trim(),
  },
  {
    id: 'blank',
    label: 'Blank Canvas',
    description: 'Start fresh with a clean sheet.',
    html: '<p></p>',
  },
];
