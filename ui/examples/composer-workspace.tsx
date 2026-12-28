import { useState } from 'react';
import { useLimiLocale, ComposerWorkspace, Sender } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

export default function WorkspaceExample() {
  const { localize } = useLimiLocale();
  const devices = [
    { id: 'local', name: localize("此计算机", "This device") },
    { id: 'cloud', name: localize("云端沙盒", "Cloud sandbox"), icon: <Icon name="layers" size={16} animated/> },
  ];
  const projects = [{ id: 'motion', name: localize("动效组件", "Motion") }, { id: 'docs', name: localize("LimiUI 文档", "LimiUI docs") }];
  const [device, setDevice] = useState('local');
  const [project, setProject] = useState('motion');
  const [guide, setGuide] = useState(true);
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState('');
  return <div style={{ width: '100%', overflowWrap: 'anywhere' }}>
    <ComposerWorkspace
      device={{ items: devices, value: device, onChange: setDevice }}
      project={{ items: projects, value: project, onChange: setProject }}
      options={[{ id: 'guide', label: localize("附带项目说明", "Include project notes"), checked: guide, onChange: setGuide }]}
      context={{ used: (guide ? 1536 : 1024) + draft.length, limit: 8192 }}>
      <Sender value={draft} onChange={setDraft} placeholder={localize("输入任务…", "Describe a task…")} onSubmit={text => {
        setSent([localize("模拟发送", "Simulate send"), devices.find(item => item.id === device)?.name,
          projects.find(item => item.id === project)?.name, guide && localize("项目说明", "Project notes"), text].filter(Boolean).join(' · '));
        setDraft('');
      }}/>
    </ComposerWorkspace>
    <output className="limi-control-note">{sent}</output>
  </div>;
}
