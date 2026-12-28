import { useLimiLocale, CodeBlock } from '@/components/ui';

export default function CodeBlockExample() {
  const { localize } = useLimiLocale();
  const code = ['const tags = [', localize("  \"原型\", \"动效\", \"文档\"", "  \"Prototype\", \"Motion\", \"Docs\""), '];', 'tags.join(" · ");'].join('\n');
  return <CodeBlock filename="tags.js" lineNumbers collapseAfter={2} language="JavaScript" code={code} />;
}
