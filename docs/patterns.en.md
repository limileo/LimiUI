# Choosing components and testing interactions

[Home](../README.en.md) · [简体中文](patterns.md)

## Find the right entry point

Search by name in the [local docs](http://127.0.0.1:3101/components?lang=en). Each API table lists properties, types and usage. Open Code and choose standalone mode to copy public imports. Repository source uses an internal alias. Use `limiui` in a consuming app.

| Goal | Choose | Check |
| --- | --- | --- |
| Collect a project name | [InputGroup](../ui/examples/input-group.tsx) | Keep the label visible, place errors by the field and retain input on retry |
| Pick a release date | [DatePicker](../ui/examples/date-picker.tsx) | Arrow keys move, Enter selects and Escape cancels. Restore focus to the trigger |
| Switch between a few views | [SegmentedControl](../ui/examples/segmented-control.tsx) | Stable values preserve selection across language changes |
| Pick from a long list | [Select](../ui/examples/select.tsx) | Check disabled options, keyboard selection and viewport edges |
| Collapse project navigation | [SidebarLayout](../ui/examples/sidebar-layout.tsx) | Keep the toggle inside the sidebar and dismiss the narrow drawer with Escape |
| Compare time series | [LineChart](../ui/examples/line-chart.tsx) | Match `labels` and each set of `values` by index. Supply a readable name and units |
| Handle empty, busy and failed states | [Empty](../ui/examples/empty.tsx), [Spinner](../ui/examples/spinner.tsx), [Alert](../ui/examples/alert.tsx) | Suggest a next step, identify what is loading, offer recovery |

## Give forms clear states

Use `YYYY-MM-DD` for `value`, `min` and `max`. An empty string clears the selection. Update controlled inputs in `onChange`. Use `defaultValue` for an initial value only. `Button` defaults to `button`, so pass `type="submit"` to submit a form.

```tsx
import { useState } from 'react';
import { Button, InputGroup, useLimiLocale } from 'limiui';

export function Project({ save }: { save: (name: string) => Promise<void> }) {
  const { localize } = useLimiLocale();
  const [name, setName] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'failed'>('idle');
  const busy = state === 'busy';
  return (
    <form style={{ display: 'grid', gap: 12 }} onSubmit={async event => {
      event.preventDefault();
      if (busy || !name.trim()) return;
      setState('busy');
      try {
        await save(name.trim());
        setState('saved');
      } catch {
        setState('failed');
      }
    }}>
      <InputGroup label={localize('项目名称', 'Project name')} required value={name}
        disabled={busy} onChange={event => { setName(event.target.value); setState('idle'); }} />
      <Button type="submit" loading={busy} disabled={!name.trim()}>
        {localize('保存', 'Save')}
      </Button>
      <div role="status">
        {state === 'saved' && localize('已保存', 'Saved')}
        {state === 'failed' && localize('保存失败，请重试。', 'Could not save. Try again.')}
      </div>
    </form>
  );
}
```

Pass `save={async () => {}}` for success or `save={async () => { throw Error() }}` for failure. The draft survives a failed save and can be retried. Keep 12px between the button and status text.

## Compose larger pages

- Use [Sender](../ui/examples/sender.tsx) for messages. Use [AIComposer](../ui/blocks/composer.tsx) for workspaces, upload queues or reasoning controls. See the [model guide](model.en.md) for requests, cancellation and permissions.
- [Blocks](http://127.0.0.1:3101/blocks?lang=en) contains 10 named imports. Chat, table filtering, validation and preferences are source examples you can copy.
- Test rapid reversals, keyboard input, light and dark themes and reduced motion. Use a screen reader to confirm labels, errors and results. Give every icon-only button an accessible name.
