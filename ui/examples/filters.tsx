import { useState } from 'react';
import { useLimiLocale, Badge, Button, Empty, SearchField, Select, Table, Toolbar } from '@/components/ui';

export default function FilterableTable() {
  const { localize } = useLimiLocale();
  const models = [
    { name: 'DeepSeek V3', type: 'text', online: true },
    { name: 'GPT Image', type: 'image', online: true },
    { name: 'Gemini Pro', type: 'text', online: false },
  ];
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const rows = models.filter(row =>
    (!type || type === row.type) && row.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div style={{ width: '100%', display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <Toolbar>
        <SearchField placeholder={localize("搜索模型", "Find a model")} value={query} onChange={e => setQuery(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <Select aria-label={localize("模型类型", "Model type")} value={type} onChange={e => setType(e.target.value)}
            style={{ width: 108 }}>
            <option value="">{localize("全部类型", "All types")}</option>
            <option value="text">{localize("文本", "Text")}</option>
            <option value="image">{localize("图像", "Images")}</option>
          </Select>
          <Button onClick={() => { setQuery(''); setType(''); }}>{localize("重置", "Reset")}</Button>
        </div>
      </Toolbar>
      <Table aria-label={localize("模型列表", "Models")}>
        <thead>
          <tr><th>{localize("模型名称", "Name")}</th><th>{localize("类型", "Type")}</th><th>{localize("状态", "Status")}</th></tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>{row.type === 'text' ? localize('文本', 'Text') : localize('图像', 'Images')}</td>
              <td><Badge tone={row.online ? 'success' : 'neutral'}>{row.online ? localize("可用", "Active") : localize("已停用", "Off")}</Badge></td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={3}>
            <Empty role="status" size="sm" scene={type ? 'filter' : 'search'}
              title={localize("没有匹配的模型", "No matching models")} description={localize("试试其他关键词或重置筛选。", "Try another keyword or clear the filters.")} />
          </td></tr>}
        </tbody>
      </Table>
    </div>
  );
}
