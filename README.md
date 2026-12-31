<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/cover-dark-en.png">
    <img src="docs/assets/cover-light-en.png" width="100%" alt="LimiUI — A minimal React component library for modern digital products">
  </picture>
</h1>

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>　<a href="#start">Quick&nbsp;start</a>　<a href="#templates">Templates</a>　<a href="#components">Components</a>　<a href="ui/README.en.md">Package&nbsp;guide</a>　<a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/limiui"><img alt="Latest version on npm" src="https://img.shields.io/npm/v/limiui?logo=npm&amp;color=cb3837"></a>
  <a href="https://www.npmjs.com/package/limiui?activeTab=versions"><img alt="View npm download statistics" src="https://img.shields.io/badge/downloads-npm-7252d3"></a>
  <a href="https://github.com/limileo/LimiUI/actions/workflows/ci.yml?query=branch%3Amain"><img alt="Checks on main" src="https://img.shields.io/github/actions/workflow/status/limileo/LimiUI/ci.yml?branch=main&amp;label=CI"></a>
  <a href="ui/package.json"><img alt="React 18.2–19" src="https://img.shields.io/badge/React-18.2%E2%80%9319-087EA4?logo=react&amp;logoColor=61DAFB"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-469527"></a>
  <a href="https://ui.limi.art/?lang=en"><img alt="Documentation · ui.limi.art" src="https://img.shields.io/badge/docs-ui.limi.art-7050d4"></a>
  <a href="https://x.com/limi_lab"><img alt="X @limi_lab" src="https://img.shields.io/badge/X-limi__lab-121212?logo=x&amp;logoColor=white"></a>
</p>

LimiUI includes **89 components**, **10 importable blocks**, **4 source examples**, and **12 application templates**. Start with a date picker or adapt a complete chat workspace, analytics dashboard or product site.

**Building with AI?** [Connect the MCP server](docs/coding-assistants.en.md), [use the Agent Skill](skills/limiui/SKILL.md) or share [llms.txt](https://ui.limi.art/llms.txt) with your assistant.

## Components in action

These recordings show the React examples in this repository. Select a preview to open its source.

<table>
<tr>
<td width="50%" valign="top">
<a href="ui/examples/composer-attachments.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/composer-attachments-en-still.webp">
    <img src="docs/assets/previews/composer-attachments-en.webp" width="100%" alt="Composer attachments">
  </picture>
</a>
<br>
<a href="ui/examples/composer-attachments.tsx"><strong>Attachments</strong></a><br>
Track each file as it uploads.
</td>
<td width="50%" valign="top">
<a href="ui/examples/reasoning-picker.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/reasoning-picker-en-still.webp">
    <img src="docs/assets/previews/reasoning-picker-en.webp" width="100%" alt="Reasoning effort">
  </picture>
</a>
<br>
<a href="ui/examples/reasoning-picker.tsx"><strong>Reasoning effort</strong></a><br>
Drag to change the effort level and color.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="ui/examples/line-chart.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/line-chart-en-still.webp">
    <img src="docs/assets/previews/line-chart-en.webp" width="100%" alt="Line chart">
  </picture>
</a>
<br>
<a href="ui/examples/line-chart.tsx"><strong>Line chart</strong></a><br>
Compare signups and activations by day.
</td>
<td width="50%" valign="top">
<a href="ui/examples/donut-chart.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/donut-chart-en-still.webp">
    <img src="docs/assets/previews/donut-chart-en.webp" width="100%" alt="Donut chart">
  </picture>
</a>
<br>
<a href="ui/examples/donut-chart.tsx"><strong>Donut chart</strong></a><br>
Hover to see each category’s share.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="ui/examples/switch.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/switch-en-still.webp">
    <img src="docs/assets/previews/switch-en.webp" width="100%" alt="Preferences">
  </picture>
</a>
<br>
<a href="ui/examples/switch.tsx"><strong>Switches</strong></a><br>
Set streaming, search and thinking options.
</td>
<td width="50%" valign="top">
<a href="ui/examples/dot-globe.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/dot-globe-still.webp">
    <img src="docs/assets/previews/dot-globe.webp" width="100%" alt="Dot globe">
  </picture>
</a>
<br>
<a href="ui/examples/dot-globe.tsx"><strong>Dot globe</strong></a><br>
Follow routes as the globe rotates.
</td>
</tr>
</table>

## Inside Limi Studio

In Limi Studio, open the global network dashboard, pick a city to locate its node, then switch to Code to inspect the TSX. The project list, chat and preview work together using local sample data.

[![Limi Studio project list, chat and live network preview](docs/assets/studio-en.png)](ui/home-studio.tsx)

[Workspace source](ui/home-studio.tsx) · [Composer](ui/blocks/composer.tsx) · [Tool approval](ui/examples/tool-approval.tsx) · [Parallel tools](https://ui.limi.art/components/tool-call/?lang=en) · [Network preview](ui/playground/network.tsx) · [Connect a model](docs/model.en.md)

<a name="start"></a>

## Quick start

Try a component in the [Playground](https://ui.limi.art/playground/?lang=en). Edit the TSX, preview the result and copy the code into your app.

### Add LimiUI to a React app

Install [LimiUI from npm](https://www.npmjs.com/package/limiui) in an app running React 18.2 through 19. Import `limiui/styles.css` once in your app entry point.

```sh
npm install limiui
```

In this example, choosing a publish date enables the clear button. Your bundler must support ESM and CSS imports.

```tsx
'use client';

import 'limiui/styles.css';
import { useState } from 'react';
import { Button, DatePicker, LimiProvider } from 'limiui';

export default function Schedule() {
  const [date, setDate] = useState('');
  return (
    <LimiProvider locale="en-US">
      <section lang="en-US" style={{ display: 'grid', gap: 12 }}>
        <DatePicker aria-label="Publish date" value={date} onChange={setDate} />
        <Button disabled={!date} onClick={() => setDate('')}>Clear date</Button>
      </section>
    </LimiProvider>
  );
}
```

### Create a project

Run [create-limiui](packages/create-limiui/README.md) with Node.js 22.12 or later. Choose Vite or Next.js, a blank app, AI workspace or dashboard, and English or Simplified Chinese. Optionally add project rules for Codex, Cursor or Claude Code.

```sh
npx create-limiui@latest
```

Or create a dashboard directly. This creates a new directory and installs dependencies from npm. Existing directories are left untouched.

```sh
npx create-limiui@latest my-app --framework vite --template dashboard --lang en --yes --install
cd my-app
npm run dev
```

[Setup and optional offline installation](docs/getting-started.en.md) · [FAQ](docs/faq.en.md)

### Preview the docs locally

Use Node.js 22 or later and npm. If you already have the source, run the last two commands in the repository root. The demos require no account or model key.

```sh
git clone https://github.com/limileo/LimiUI.git
cd LimiUI
npm ci
npm run dev
```

Open the [local docs](http://127.0.0.1:3101/?lang=en). Press ⌘ K or Ctrl K and search for `DatePicker`. Open Code to copy an example with package imports. After building, open `build/ui/index.html` for offline browsing.

<a name="templates"></a>

## 12 application templates

Select a screenshot to enlarge it or a title to open the source. The three dashboards share a layout and use [different metric definitions](ui/apps/dashboard/data.ts).

<table>
<tr>
<td width="33%" valign="top">
<a href="docs/assets/templates/gateway-en.webp"><img src="docs/assets/templates/gateway-en.webp" width="100%" alt="AI gateway"></a>
<br>
<a href="ui/apps/sites/gateway.tsx"><strong>AI gateway</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/usage-en.webp"><img src="docs/assets/templates/usage-en.webp" width="100%" alt="Model usage"></a>
<br>
<a href="ui/apps/dashboard/dashboard.tsx"><strong>Model usage</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/vault-en.webp"><img src="docs/assets/templates/vault-en.webp" width="100%" alt="Private AI"></a>
<br>
<a href="ui/apps/sites/vault.tsx"><strong>Private AI</strong></a>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="docs/assets/templates/chat-en.webp"><img src="docs/assets/templates/chat-en.webp" width="100%" alt="Chat assistant"></a>
<br>
<a href="ui/apps/chat.tsx"><strong>AI chat</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/writing-en.webp"><img src="docs/assets/templates/writing-en.webp" width="100%" alt="Writing studio"></a>
<br>
<a href="ui/apps/workflow/writing.tsx"><strong>Writing studio</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/research-en.webp"><img src="docs/assets/templates/research-en.webp" width="100%" alt="Interview research"></a>
<br>
<a href="ui/apps/interviews.tsx"><strong>User study</strong></a>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="docs/assets/templates/agent-en.webp"><img src="docs/assets/templates/agent-en.webp" width="100%" alt="Agent workspace"></a>
<br>
<a href="ui/apps/workflow/agent.tsx"><strong>Agent studio</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/analytics-en.webp"><img src="docs/assets/templates/analytics-en.webp" width="100%" alt="AI analysis"></a>
<br>
<a href="ui/apps/workflow/analytics.tsx"><strong>AI analysis</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/notes-en.webp"><img src="docs/assets/templates/notes-en.webp" width="100%" alt="Meeting notes"></a>
<br>
<a href="ui/apps/sites/notes.tsx"><strong>Meeting notes</strong></a>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="docs/assets/templates/growth-en.webp"><img src="docs/assets/templates/growth-en.webp" width="100%" alt="Growth funnel"></a>
<br>
<a href="ui/apps/dashboard/dashboard.tsx"><strong>Growth funnel</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/revenue-en.webp"><img src="docs/assets/templates/revenue-en.webp" width="100%" alt="Subscription revenue"></a>
<br>
<a href="ui/apps/dashboard/dashboard.tsx"><strong>Revenue</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/build-en.webp"><img src="docs/assets/templates/build-en.webp" width="100%" alt="Developer day"></a>
<br>
<a href="ui/apps/sites/build-day.tsx"><strong>Dev day</strong></a>
</td>
</tr>
</table>

Once the local docs are running, try the [template gallery](http://127.0.0.1:3101/templates?lang=en). Five standalone projects in `build/ui/` cover all twelve templates.

Project guides · [Chat and research](ui/apps/README.md) · [AI workflows](ui/apps/workflow/README.md) · [Dashboards](ui/apps/dashboard/README.md) · [Product and landing pages](ui/apps/sites/README.md)

<a name="components"></a>

## Component index

Import components from `limiui` and icons from `limiui/icons`. These links open the repository demos. Replace the internal `@/components/ui` alias with the public imports in the [package guide](ui/README.en.md).

<details>
<summary><strong>Browse examples for all 89 components by category</strong></summary>

### General (3)

[Button](ui/examples/button.tsx) · [Toolbar](ui/examples/toolbar.tsx) · [Separator](ui/examples/separator.tsx)

### Navigation (6)

[SidebarLayout](ui/examples/sidebar-layout.tsx) · [Breadcrumb](ui/examples/breadcrumb.tsx) · [Tabs](ui/examples/tabs.tsx) · [SegmentedControl](ui/examples/segmented-control.tsx) · [Steps](ui/examples/steps.tsx) · [Pagination](ui/examples/pagination.tsx)

### Forms (12)

[Input](ui/examples/input.tsx) · [InputGroup](ui/examples/input-group.tsx) · [Textarea](ui/examples/textarea.tsx) · [SearchField](ui/examples/search-field.tsx) · [PasswordInput](ui/examples/password-input.tsx) · [TagInput](ui/examples/tag-input.tsx) · [Select](ui/examples/select.tsx) · [DatePicker](ui/examples/date-picker.tsx) · [Checkbox](ui/examples/checkbox.tsx) · [RadioGroup](ui/examples/radio-group.tsx) · [Switch](ui/examples/switch.tsx) · [Slider](ui/examples/slider.tsx)

### Data display (9)

[Avatar](ui/examples/avatar.tsx) · [Badge](ui/examples/badge.tsx) · [Card](ui/examples/card.tsx) · [Metric](ui/examples/metric.tsx) · [Table](ui/examples/table.tsx) · [Accordion](ui/examples/accordion.tsx) · [Tooltip](ui/examples/tooltip.tsx) · [Empty](ui/examples/empty.tsx) · [Illustration](ui/examples/illustration.tsx)

### Feedback (7)

[Alert](ui/examples/alert.tsx) · [Dialog](ui/examples/dialog.tsx) · [Drawer](ui/examples/drawer.tsx) · [Progress](ui/examples/progress.tsx) · [Skeleton](ui/examples/skeleton.tsx) · [Spinner](ui/examples/spinner.tsx) · [Toast](ui/examples/toast.tsx)

### AI chat (37)

[Thinking](ui/examples/thinking.tsx) · [ThoughtChain](ui/examples/thought-chain.tsx) · [ToolCall](ui/examples/tool-call.tsx) · [ToolApproval](ui/examples/tool-approval.tsx) · [StreamingText](ui/examples/streaming-text.tsx) · [Markdown](ui/examples/markdown.tsx) · [CodeBlock](ui/examples/code-block.tsx) · [Sources](ui/examples/sources.tsx) · [Citation](ui/examples/citation.tsx) · [Artifact](ui/examples/artifact.tsx) · [Welcome](ui/examples/welcome.tsx) · [AgentPlan](ui/examples/agent-plan.tsx) · [InlineEdit](ui/examples/inline-edit.tsx) · [DiffView](ui/examples/diff-view.tsx) · [VoiceInput](ui/examples/voice-input.tsx) · [InsightCard](ui/examples/insight-card.tsx) · [MemoryChips](ui/examples/memory-chips.tsx) · [QuotaBanner](ui/examples/quota-banner.tsx) · [SuggestionBanner](ui/examples/suggestion-banner.tsx) · [Prompts](ui/examples/prompts.tsx) · [Conversations](ui/examples/conversations.tsx) · [MessageList](ui/examples/message-list.tsx) · [Bubble](ui/examples/bubble.tsx) · [MessageQuote](ui/examples/message-quote.tsx) · [MessageActions](ui/examples/message-actions.tsx) · [Feedback](ui/examples/feedback.tsx) · [MessageBranch](ui/examples/message-branch.tsx) · [Suggestion](ui/examples/suggestion.tsx) · [Sender](ui/examples/sender.tsx) · [ComposerWorkspace](ui/examples/composer-workspace.tsx) · [ComposerAttachments](ui/examples/composer-attachments.tsx) · [ModelPicker](ui/examples/model-picker.tsx) · [PermissionPicker](ui/examples/permission-picker.tsx) · [ReasoningPicker](ui/examples/reasoning-picker.tsx) · [ContextUsage](ui/examples/context-usage.tsx) · [Attachments](ui/examples/attachments.tsx) · [FileCard](ui/examples/file-card.tsx)

### Charts (11)

[LineChart](ui/examples/line-chart.tsx) · [AreaChart](ui/examples/area-chart.tsx) · [BarChart](ui/examples/bar-chart.tsx) · [DonutChart](ui/examples/donut-chart.tsx) · [RankChart](ui/examples/rank-chart.tsx) · [FunnelChart](ui/examples/funnel-chart.tsx) · [Heatmap](ui/examples/heatmap.tsx) · [ActivityCalendar](ui/examples/activity-calendar.tsx) · [RadarChart](ui/examples/radar-chart.tsx) · [ScatterChart](ui/examples/scatter-chart.tsx) · [Sparkline](ui/examples/sparkline.tsx)

### Visual effects (4)

[DotGlobe](ui/examples/dot-globe.tsx) · [ParticleWave](ui/examples/particle-wave.tsx) · [OrbitCore](ui/examples/orbit-core.tsx) · [BeamFlow](ui/examples/beam-flow.tsx)

</details>

### 10 importable blocks

Import blocks from `limiui/blocks` and load `limiui/blocks.css` after `limiui/styles.css`.

| Use case | Examples |
| --- | --- |
| Input and uploads | [AIComposer](ui/blocks/composer.tsx) · [FileQueue](ui/blocks/queue.tsx) |
| Progress and search | [AgentProgress](ui/blocks/progress.tsx) · [WebSearch](ui/blocks/search.tsx) · [SourceViewer](ui/blocks/references.tsx) |
| Editing and comparison | [ArtifactWorkspace](ui/blocks/versions.tsx) · [ModelCompare](ui/blocks/compare.tsx) |
| Configuration and usage | [AgentBuilder](ui/blocks/builder.tsx) · [TrendChart](ui/blocks/trend.tsx) · [UsageDashboard](ui/blocks/usage.tsx) |

### 4 source examples

Replace the internal import paths when you copy these examples into an app.

[Chat assistant](ui/examples/chat.tsx) · [Table filters](ui/examples/filters.tsx) · [Form validation](ui/examples/fields.tsx) · [Preferences](ui/examples/toggles.tsx)

## Design and development

| Goal | Resources |
| --- | --- |
| Pick a component | [Patterns and accessibility](docs/patterns.en.md) · [Homepage preview](docs/assets/limiui-en.png) |
| Customize the interface | [Design](ui/STYLE.md) · [Motion](ui/MOTION.md) · [Themes and localization](docs/customization.en.md) |
| Find assets | [Icons](src/components/ui/icons.tsx) · [Illustrations](ui/ILLUSTRATIONS.md) · [Design tokens](src/components/ui/theme.css) |
| Connect a model | [Streaming, cancellation and approvals](docs/model.en.md) · [Sample server](ui/apps/server.mjs) |
| Upgrade an app | [Migration guide](docs/upgrade.en.md) · [Changelog](CHANGELOG.md) |

## Contributing

[Search issues](https://github.com/limileo/LimiUI/issues) · [Report a bug](https://github.com/limileo/LimiUI/issues/new?template=bug.yml) · [Request a feature](https://github.com/limileo/LimiUI/issues/new?template=feature.yml) · [Report a docs issue](https://github.com/limileo/LimiUI/issues/new?template=docs.yml) · [Report a vulnerability privately](https://github.com/limileo/LimiUI/security/advisories/new)

We welcome reproducible bugs, use cases and code improvements. Read the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md) first. Use the [private reporting process](SECURITY.md) for security issues.

Run `npm run check` in the repository root to verify types, examples, docs, builds and bundle sizes. [Browser tests](docs/quality.md) · [Release checklist](RELEASING.md) · [Roadmap](ROADMAP.md)

LimiUI uses the [MIT license](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for attribution and licensing details.
