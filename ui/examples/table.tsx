import { useLimiLocale, Badge, Table } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <Table aria-label={localize("项目列表", "Projects")}>
      <thead><tr><th>{localize("项目名称", "Project name")}</th><th>{localize("状态", "Status")}</th></tr></thead>
      <tbody>
        <tr><td>{localize("设计系统", "Design system")}</td><td><Badge tone="success">{localize("已发布", "Published")}</Badge></td></tr>
        <tr><td>{localize("工作台", "Workspace")}</td><td><Badge>{localize("草稿", "Draft")}</Badge></td></tr>
      </tbody>
    </Table>
  );
}
