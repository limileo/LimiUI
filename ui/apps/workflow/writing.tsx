import { isEnglish, otherSampleText, siteText } from '../../language';
import { useEffect, useState } from 'react';
import {
  Button,
  InlineEdit,
  DiffView,
  VoiceInput,
  Select,
  Input,
  Drawer,
  SuggestionBanner,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { download } from './save';

type Draft = { title: string; text: string; versions: string[] };
const sampleDrafts = (localize: typeof siteText): Draft[] => [
  {
    title: localize("让协作回到文稿里", "Team reviews"),
    text: localize("我们将会在本周推出全新的协作审阅功能。过去，一篇文稿往往要在三个群里来回传递，最后却没人知道哪一份是定稿。\n\n现在，团队成员可以直接在原文上进行修改，作者可以逐条查看建议，并且保留每一次决定。即使有人改动了同一句话，你仍然可以看到原来的表达。\n\n我们希望通过这次更新，让每个人都可以把时间花在内容本身。", "We are going to launch shared reviews this week. In the past, a draft moved between three group chats and nobody knew which version was final.\n\nNow you can suggest edits in context and approve them one by one. We want to keep decisions with the draft."),
    versions: [localize("我们准备推出协作审阅。\n\n在原文上提出建议，逐条确认修改。", "We plan to launch shared reviews.\n\nSuggest edits in context and approve them one by one.")],
  },
  {
    title: localize("访谈招募邀请", "Interview invitation"),
    text: localize("我们将会在下周进行一次线上访谈，希望了解你在整理团队资料时遇到的困难。\n\n如果你愿意和我们进行交流，请回复你方便的时间。", "We are going to host an online interview next week. We want to hear about the challenges of organizing team documents.\n\nIf you can join us, please reply with a convenient time."),
    versions: [],
  },
  {
    title: localize("周会提纲", "Weekly agenda"),
    text: localize("我们将会先进行一次产品演示，然后讨论本周的反馈，并且确定下一轮访谈的时间。", "We are going to start with a demo, review this week’s feedback and set a date for the next interviews."),
    versions: [],
  },
];
const initial = sampleDrafts(siteText);
const key = 'limiui:writing:session-v1';
function loadDrafts() {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (
      Array.isArray(data) &&
      data.length &&
      data.every(
        (d) =>
          typeof d?.title === 'string' &&
          typeof d.text === 'string' &&
          Array.isArray(d.versions) &&
          d.versions.every((v: unknown) => typeof v === 'string'),
      )
    ) {
      // Sample slots precede user drafts. Only replace the exact original text and history.
      const previous = sampleDrafts(otherSampleText);
      return (data as Draft[]).map((draft, index) => {
        const sample = previous[index];
        if (!sample) return draft;
        const title = draft.title === sample.title ? initial[index].title : draft.title;
        if (draft.text === sample.text && draft.versions.length === sample.versions.length &&
          draft.versions.every((text, i) => text === sample.versions[i])) return { ...initial[index], title };
        return { ...draft, title };
      });
    }
  } catch {}
  return initial;
}
function rewrite(text: string, action: string) {
  if (isEnglish) {
    if (action === 'Shorten') return text.replace(/are going to/g, 'will').replace(/In the past, /g, '').replace(/We want to/g, 'We’ll');
    return text.replace(/We are going to/g, 'We plan to').replace(/nobody knew/g, 'no one could confirm')
      .replace(/We want to/g, 'We hope to').replace(/In the past,/g, 'Previously,');
  }
  if (action === '精简')
    return text
      .replace(/将会/g, '将')
      .replace(/进行一次/g, '开展')
      .replace(/进行修改/g, '修改')
      .replace(/进行交流/g, '交流')
      .replace(/并且/g, '并')
      .replace(/全新的/g, '新的')
      .replace(/可以直接/g, '可')
      .replace(/我们希望通过这次更新，让/g, '这次更新让');
  return text
    .replace('我们将会', '我们计划')
    .replace('过去，', '以往，')
    .replace('来回传递', '反复流转')
    .replace('现在，', '如今，')
    .replace('没人知道', '无人能确认')
    .replace('我们希望', '我们期待');
}
export function Writing({ showcase }: { showcase?: boolean }) {
  const [drafts, set] = useState(() => (showcase ? initial : loadDrafts()));
  const [index, select] = useState(0);
  const [local, saved] = useState(true);
  const [history, browse] = useState(false);
  const [version, view] = useState(0);
  const [hidden, dismiss] = useState(false);
  const [previous, backup] = useState<string>();
  const doc = drafts[index];
  const title = doc.title.trim() || siteText("未命名文稿", "Untitled");
  useEffect(() => {
    if (showcase) return;
    try {
      sessionStorage.setItem(key, JSON.stringify(drafts));
      saved(true);
    } catch {
      saved(false);
    }
  }, [drafts, showcase]);
  function update(patch: Partial<Draft>) {
    set(drafts.map((d, i) => (index === i ? { ...d, ...patch } : d)));
  }
  function change(text: string) {
    update({ text });
    backup(undefined);
  }
  function switchTo(i: number) {
    select(i);
    view(0);
    dismiss(false);
    backup(undefined);
  }
  function snapshots() {
    return doc.text && doc.text !== doc.versions[0] ? [doc.text, ...doc.versions].slice(0, 20) : doc.versions;
  }
  function restore() {
    update({ text: doc.versions[version], versions: snapshots() });
    backup(undefined);
    browse(false);
    view(0);
  }
  const lead = doc.text.split(/[。！？.!?\n]/)[0];
  const intro = lead ? siteText("摘要 · ", "Summary · ") + lead + siteText('。', '.') + '\n\n' : '';
  return (
    <>
      <header className="wf-top">
        <div>
          <small>{siteText(`我的文稿　/　共 ${drafts.length} 篇`, `My drafts · ${drafts.length}`)}</small>
          <h1>{siteText("写作工作台", "Writing studio")}</h1>
        </div>
        <div className="wf-actions">
          <Button
            variant="secondary"
            onClick={() => {
              set([...drafts, { title: '', text: '', versions: [] }]);
              switchTo(drafts.length);
            }}
          >
            <Icon name="plus" size={16} />
            {siteText("新建文稿", "New draft")}
          </Button>
          <Button
            disabled={!doc.text.trim()}
            onClick={() => download(title + '.md', '# ' + title + '\n\n' + doc.text)}
          >
            <Icon name="download" size={16} />
            {siteText("导出 Markdown", "Export Markdown")}
          </Button>
        </div>
      </header>
      <div className="wf-grid">
        <section className="wf-paper squircle">
          <div className="wf-row">
            <div className="wf-select">
              <Select aria-label={siteText("切换文稿", "Switch drafts")} value={String(index)} onChange={(e) => switchTo(+e.target.value)}>
                <optgroup label={siteText("示例文稿", "Samples")}>
                  {drafts.slice(0, initial.length).map((d, i) => (
                    <option value={i} key={i}>
                      {d.title || siteText("未命名文稿", "Untitled")}
                    </option>
                  ))}
                </optgroup>
                {drafts.length > initial.length && (
                  <optgroup label={siteText("我的草稿", "My drafts")}>
                    {drafts.slice(initial.length).map((d, i) => (
                      <option value={initial.length + i} key={i}>
                        {d.title || siteText("未命名文稿", "Untitled")}
                      </option>
                    ))}
                  </optgroup>
                )}
              </Select>
            </div>
            <Button
              variant="ghost"
              size="sm"
              disabled={!doc.versions.length}
              onClick={() => {
                view(0);
                browse(true);
              }}
            >
              <Icon name="clock" size={15} />
              {siteText("历史版本", "History")}
            </Button>
          </div>
          <Input
            className="wf-title"
            aria-label={siteText("文稿标题", "Title")}
            placeholder={siteText("未命名文稿", "Untitled")}
            value={doc.title}
            onChange={(e) => update({ title: e.target.value })}
          />
          <InlineEdit
            key={index}
            label={siteText("编辑正文", "Body")}
            value={doc.text}
            onChange={(text, reason) => {
              if (reason === 'accept') {
                update({ text, versions: snapshots() });
                backup(undefined);
              } else change(text);
            }}
            rows={12}
            placeholder={siteText("写点什么，或从语音草稿开始…", "Start typing or record a voice draft…")}
            onRewrite={rewrite}
          />
          <footer className="wf-row">
            <small role="status">
              {Array.from(doc.text).length} {siteText("字 ·", "chars ·")} {local ? siteText("保存在当前标签页", "Saved in this tab") : siteText("无法保存，请及时导出", "Save failed. Export now.")}
            </small>
            <Button
              size="sm"
              variant="secondary"
              disabled={!doc.text || doc.versions[0] === doc.text}
              onClick={() => update({ versions: snapshots() })}
            >
              {siteText("保存快照", "Save snapshot")}
            </Button>
          </footer>
        </section>
        <aside className="wf-stack">
          <div className="wf-paper squircle">
            <h2>
              <Icon name="edit" size={18} />
              {siteText("写作助手", "Writing assistant")}
            </h2>
            <p>{siteText("选中正文后，选择精简或润色。逐句对照高亮的变化，接受后再替换原文。", "Select text to shorten or polish. Review the highlighted changes before accepting.")}</p>
            <small>{siteText("本地词组改写 · 接受改写前自动保存快照", "Local edits · A snapshot is saved before each change")}</small>
          </div>
          {!hidden && intro && (previous !== undefined || !doc.text.startsWith(siteText("摘要 · ", "Summary · "))) && (
            <SuggestionBanner
              title={siteText("把首句提到开头作摘要", "Use the first sentence as a summary")}
              description={previous === undefined ? intro : siteText("已添加到正文开头。", "Added to the start.")}
              applied={previous !== undefined}
              onDismiss={() => dismiss(true)}
              onApply={() => {
                backup(doc.text);
                update({ text: intro + doc.text, versions: snapshots() });
              }}
              onUndo={() => change(previous ?? doc.text)}
            />
          )}
          <div className="wf-paper squircle">
            <h2>
              <Icon name="mic" size={17} />
              {siteText("语音草稿", "Voice draft")}
            </h2>
            <p>{siteText("录音仅供本机回放，手动校对后追加到正文。", "Play recordings locally. Review the text before inserting it.")}</p>
            <VoiceInput
              key={index}
              onConfirm={(text) => change([doc.text, text].filter(Boolean).join('\n\n'))}
            />
          </div>
        </aside>
      </div>
      {!showcase && (
        <Drawer title={siteText("正文快照", "Draft snapshots")} open={history} onClose={() => browse(false)}>
          {doc.versions.length > 0 && (
            <div className="wf-stack">
              <Select aria-label={siteText("选择快照", "Select snapshot")} value={String(version)} onChange={(e) => view(+e.target.value)}>
                {doc.versions.map((v, i) => (
                  <option key={i} value={i}>
                    {siteText("快照", "Snapshot")} {doc.versions.length - i} · {Array.from(v).length} {siteText("字", "chars")}
                  </option>
                ))}
              </Select>
              <DiffView
                files={[
                  {
                    id: 'restore',
                    mode: 'text',
                    name: siteText("当前正文 → 所选快照", "Current → Snapshot"),
                    before: doc.text,
                    after: doc.versions[version],
                  },
                ]}
              />
              <Button disabled={doc.text === doc.versions[version]} onClick={restore}>
                {siteText("保留当前正文并恢复", "Save and restore")}
              </Button>
            </div>
          )}
        </Drawer>
      )}
    </>
  );
}
