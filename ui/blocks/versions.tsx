import { useLimiLocale } from '@/components/ui';
import { useState } from 'react';
import { ArtifactWorkspace } from '@/components/ui/blocks';

export default function VersionsExample() {
  const { localize } = useLimiLocale();
  const [index, choose] = useState(1);
  return <ArtifactWorkspace title={localize("访谈摘要", "Interview summary")} versions={[localize("搜索不够明显。", "Search is hard to find."), localize("### 产品建议\n5 位用户希望把搜索移到页面顶部。", "### Recommendation\nFive users want search at the top of the page.")]}
    index={index} onChange={choose} onExport={text => {
      const link = document.createElement('a');
      link.download = localize("摘要-v", "Summary-v") + (index + 1) + '.md';
      link.href = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(text);
      link.click();
    }} />;
}
