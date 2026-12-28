import type { ComponentPropsWithoutRef } from 'react';
import { Assistant, Scene, ink, type SceneProps } from './illustrations/parts';
import { Filter, Folder, Inbox, Search, Trash } from './illustrations/organize';
import { Chat, Drafts, Favorites, Images, Upload } from './illustrations/create';
import { Calendar, Complete, History, Notifications, Team } from './illustrations/activity';
import { ErrorPage, Locked, Lost, Maintenance, Offline } from './illustrations/recovery';

const drawings = {
  folder: Folder, search: Search, filter: Filter, inbox: Inbox, trash: Trash,
  chat: Chat, images: Images, upload: Upload, favorites: Favorites, drafts: Drafts,
  notifications: Notifications, history: History, team: Team, complete: Complete, calendar: Calendar,
  offline: Offline, locked: Locked, 'not-found': Lost, error: ErrorPage, maintenance: Maintenance,
};

export type IllustrationName = keyof typeof drawings;
export type IllustrationProps = Omit<ComponentPropsWithoutRef<'svg'>, 'children' | 'name' | 'width' | 'height'> & {
  name?: IllustrationName | 'assistant';
  size?: number;
  animated?: boolean;
};

/** 默认作装饰。单独传入 aria-label 或 aria-labelledby 时提供图像语义。 */
function IllustrationView({ name = 'assistant', size = 168, animated = true, className = '', ...props }: IllustrationProps) {
  const Drawing = name === 'assistant' ? BaseAssistant : drawings[name];
  const labelled = props['aria-label'] || props['aria-labelledby'];
  return (
    <svg key={name} xmlns="http://www.w3.org/2000/svg" focusable="false"
      aria-hidden={labelled ? undefined : true} role={labelled ? 'img' : undefined} {...props}
      className={`limi-illustration ${className}`.trim()} data-scene={name} data-animated={animated}
      viewBox="0 0 224 160" width={size} height={size * 5 / 7}
      fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Scene name={name} drawing={Drawing} />
    </svg>
  );
}

function BaseAssistant({ id }: SceneProps) {
  return <Assistant id={id} y={71} scale={1.15} motion="tilt" />;
}

const scenes = {
  folder: { title: '文件夹还是空的', description: '新建文件或上传已有内容。' },
  search: { title: '没有搜索结果', description: '检查一下拼写，或换个关键词试试。' },
  filter: { title: '没有符合条件的内容', description: '减少筛选条件，看看更多结果。' },
  inbox: { title: '收件箱已清空', description: '新的消息会出现在这里。' },
  trash: { title: '回收站是空的', description: '删除的内容会暂时保存在这里。' },
  chat: { title: '从一句话开始', description: '说说你想了解什么，或发来一份资料。' },
  images: { title: '还没有图片', description: '上传第一张图片，开始整理相册。' },
  upload: { title: '还没有上传文件', description: '选择需要上传的文件。' },
  favorites: { title: '还没有收藏', description: '遇到喜欢的内容，点亮星标就能在这里找到。' },
  drafts: { title: '还没有草稿', description: '写下一个想法，稍后可以继续编辑。' },
  notifications: { title: '暂无新通知', description: '有新动态时，会在这里提醒你。' },
  history: { title: '暂无浏览记录', description: '最近查看的内容会出现在这里。' },
  team: { title: '还没有其他成员', description: '邀请伙伴加入，一起完成这个项目。' },
  complete: { title: '待办都完成了', description: '辛苦了，休息一下吧。' },
  calendar: { title: '今天没有安排', description: '留点时间给自己，或添加一条日程。' },
  offline: { title: '网络连接已断开', description: '检查网络连接，恢复后再试一次。' },
  locked: { title: '暂时无法访问', description: '请切换账号，或联系管理员申请权限。' },
  'not-found': { title: '找不到这个页面', description: '请检查链接，或返回上一级。' },
  error: { title: '内容加载失败', description: '请稍后重试。' },
  maintenance: { title: '服务维护中', description: '请稍后再来，感谢你的耐心。' },
} as const satisfies Record<IllustrationName, { title: string; description: string }>;

export const Illustration = /* @__PURE__ */ Object.assign(IllustrationView, { scenes });
