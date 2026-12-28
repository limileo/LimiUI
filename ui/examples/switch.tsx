import { useLimiLocale, Switch } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ display: 'grid', gap: 16, width: 'min(100%, 232px)' }}>
      {[localize("流式输出", "Stream responses"), localize("联网搜索", "Web search"), localize("深度思考", "Deep thinking")].map((label, index) => (
        <Switch key={index} label={label} defaultChecked={index !== 1}
          style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }} />
      ))}
    </div>
  );
}
