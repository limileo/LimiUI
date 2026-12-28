import { useRef } from 'react';
import { useLimiLocale, Button } from '@/components/ui';
import { FileQueue, useFileQueue } from '@/components/ui/blocks';

export default function QueueExample() {
  const { localize } = useLimiLocale();
  const failed = useRef(false);
  const queue = useFileQueue(async (file, signal, report) => {
    for (let percent = 0; percent < 100; percent += 10) {
      await new Promise(resolve => setTimeout(resolve, 130));
      signal.throwIfAborted();
      if (file.name === localize("提案.md", "Proposal.md") && percent === 40 && !failed.current) {
        failed.current = true;
        throw Error(localize("模拟中断", "Simulate interruption"));
      }
      report(percent);
    }
    return file.name;
  });
  return <div className="limi-block">
    <FileQueue items={queue.items} onRemove={queue.remove} onRetry={queue.retry} />
    <Button variant="secondary" onClick={() => {
      queue.items.forEach(file => queue.remove(file.id));
      failed.current = false;
      queue.add([localize("访谈.txt", "Interview.txt"),localize("提案.md", "Proposal.md"),localize("报价.csv", "Quote.csv")].map(name => new File([localize("样例", "Sample").repeat(250)], name)));
    }}>{queue.items.length ? localize("重放上传过程", "Replay upload") : localize("加入 3 份示例文件", "Add 3 sample files")}</Button>
  </div>;
}
