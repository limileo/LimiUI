import { useLimiLocale } from '@/components/ui';
import { useEffect, useState } from 'react';
import type { PermissionMode, ReasoningEffort } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { AIComposer, useFileQueue } from '@/components/ui/blocks';

export default function ComposerExample() {
  const english = useLimiLocale().locale === 'en-US';
  const models = [
    { id: 'pro', name: 'Pro', description: (english ? "All four reasoning levels" : "支持全部四档推理强度") },
    { id: 'flash', name: 'Flash', description: (english ? "Fast replies at low or medium effort" : "适合快速回复，支持低、中两档") },
  ];
  const devices = [
    { id: 'local', name: (english ? "This device" : "此计算机"), description: (english ? "Local workspace example" : "本机工作区示例") },
    { id: 'sandbox', name: (english ? "Cloud sandbox" : "云端沙盒"), icon: <Icon name="layers" size={16} animated/>, description: (english ? "Isolated environment" : "隔离环境示例") },
  ];
  const localProjects = [
    { id: 'motion', name: (english ? "Motion" : "动效组件"), description: 'projects/motion' },
    { id: 'docs', name: (english ? "LimiUI docs" : "LimiUI 文档"), description: 'projects/limiui/docs' },
  ];
  const cloudProjects = [
    { id: 'preview', name: (english ? "Preview site" : "预览站点"), description: 'sandbox/preview' },
    { id: 'demo', name: (english ? "Sample project" : "示例工程"), description: 'sandbox/demo' },
  ];
  const permissions = { 'read-only': (english ? "Read only" : "只读"), workspace: (english ? "Workspace" : "工作区"), 'full-access': (english ? "Full access" : "完全访问") };
  const levels = { low: (english ? "Low" : "低"), medium: (english ? "Medium" : "中"), high: (english ? "High" : "高"), xhigh: (english ? "Extra high" : "极高") };
  const [device, setDevice] = useState('local');
  const [project, setProject] = useState('motion');
  const projects = device === 'local' ? localProjects : cloudProjects;
  const [guide, setGuide] = useState(true);
  const [changes, setChanges] = useState(false);
  const [model, choose] = useState('pro');
  const [permission, setPermission] = useState<PermissionMode>('workspace');
  const [effort, setEffort] = useState<ReasoningEffort>('high');
  const [message, set] = useState('');
  const [result, show] = useState('');
  const [loading, generate] = useState(false);
  const queue = useFileQueue(async (file, signal, report) => {
    for (let n = 1; n <= 15; n++) {
      await new Promise(resolve => setTimeout(resolve, 70));
      signal.throwIfAborted();
      report(n * 100 / 15);
    }
    return file.name;
  });
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => generate(false), 2400);
    return () => clearTimeout(timer);
  }, [loading]);
  const efforts: ReasoningEffort[] = model === 'flash' ? ['low', 'medium'] : ['low', 'medium', 'high', 'xhigh'];
  return <div className="limi-block">
    <AIComposer value={message} onChange={set} placeholder={english ? "Describe a task or drop files here…" : "输入任务，或拖入文件…"}
      workspace={{
        device: { items: devices, value: device, onChange: id => {
          if (id === device) return;
          setDevice(id);
          setProject(id === 'local' ? localProjects[0].id : cloudProjects[0].id);
          setPermission('read-only');
          show((english ? "Device changed. Access reset to read only." : "已切换设备，权限恢复为只读。"));
        } },
        project: { items: projects, value: project, onChange: id => {
          if (id === project) return;
          setProject(id);
          setPermission('read-only');
          show((english ? "Folder changed. Access reset to read only." : "已切换目录，权限恢复为只读。"));
        } },
        options: [
          { id: 'guide', label: (english ? "Include project notes" : "附带项目说明"), checked: guide, onChange: setGuide },
          { id: 'changes', label: (english ? "Include change summary" : "附带改动摘要"), checked: changes, onChange: setChanges },
        ],
      }}
      models={models} model={model} onModelChange={next => {
        choose(next);
        if (next === 'flash' && (effort === 'high' || effort === 'xhigh')) {
          setEffort('medium');
          show((english ? "Flash supports low and medium. Effort reset to medium." : "Flash 支持低、中两档，已切换到中等推理强度。"));
        } else show('');
      }}
      permission={{ value: permission, onChange: setPermission, allowFullAccess: true }}
      reasoning={{ value: effort, onChange: next => { setEffort(next); show(''); }, efforts }}
      // 用示例历史和草稿长度估算用量。接入时改用服务返回的 token 计数。
      context={{ used: 1024 + (guide ? 512 : 0) + (changes ? 1024 : 0) + message.length, limit: 8192 }}
      queue={{ items: queue.items, onRemove: queue.remove, onRetry: queue.retry }} onFiles={queue.add}
      voice loading={loading} onCancel={() => { generate(false); show((english ? "Local demo stopped." : "已停止本地演示。")); }}
      onSubmit={text => {
        const name = models.find(item => item.id === model)?.name;
        show([(english ? "Simulated message" : "模拟发送"), devices.find(item => item.id === device)?.name, projects.find(item => item.id === project)?.name,
          guide && (english ? "Project notes" : "项目说明"), changes && (english ? "Change summary" : "改动摘要"), name, permissions[permission], (english ? "Effort " : "推理强度 ") + levels[effort],
          queue.items.length + (english ? " attachments" : " 个附件"), text].filter(Boolean).join(' · '));
        generate(true);
        set('');
        queue.items.forEach(f => queue.remove(f.id));
      }}/>
    <output>{loading ? (english ? "Simulating a reply…" : "正在模拟生成…") : result || (english ? "Local demo with sample folders and estimated usage. Recording is for playback only." : "本地演示 · 设备和目录均为示例，用量为估算值，录音仅供试听")}</output>
  </div>;
}
