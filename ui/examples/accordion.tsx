import { useLimiLocale, Accordion } from '@/components/ui';

export default function AccordionDemo() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: 'min(100%, 300px)' }}>
      <Accordion defaultValue="create" items={[
        { value: 'create', label: localize("如何创建密钥？", "How do I create a key?"), content: localize("在项目设置中选择「新建密钥」。", "Choose “New key” in project settings.") },
        { value: 'revoke', label: localize("如何撤销密钥？", "How do I revoke a key?"), content: localize("在密钥列表中选择目标密钥并撤销。", "Select the key in your key list and revoke it.") },
      ]} />
    </div>
  );
}
