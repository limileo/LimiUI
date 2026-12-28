import { avatarPhoto } from './avatar-photo';
import { siteText, isEnglish } from './language';
import { englishCatalog } from './catalog-en';
import { createElement, type ComponentType } from 'react';
import { workflowDocs } from './workflow-docs';
import AgentPlan from './examples/agent-plan';
import InlineEdit from './examples/inline-edit';
import DiffView from './examples/diff-view';
import VoiceInput from './examples/voice-input';
import InsightCard from './examples/insight-card';
import MemoryChips from './examples/memory-chips';
import QuotaBanner from './examples/quota-banner';
import SuggestionBanner from './examples/suggestion-banner';
import { sceneDocs } from './scene-docs';
import DotGlobe from './examples/dot-globe';
import ParticleWave from './examples/particle-wave';
import OrbitCore from './examples/orbit-core';
import BeamFlow from './examples/beam-flow';
import { chartDocs } from './chart-docs';
import LineChart from './examples/line-chart';
import AreaChart from './examples/area-chart';
import BarChart from './examples/bar-chart';
import DonutChart from './examples/donut-chart';
import RankChart from './examples/rank-chart';
import FunnelChart from './examples/funnel-chart';
import Heatmap from './examples/heatmap';
import ActivityCalendar from './examples/activity-calendar';
import RadarChart from './examples/radar-chart';
import ScatterChart from './examples/scatter-chart';
import Sparkline from './examples/sparkline';
import { coreDocs } from './core-docs';
import { conversationDocs } from './conversation-docs';
import { feedbackDocs } from './feedback-docs';
import { navigationDocs } from './navigation-docs';
import Button from './examples/button';
import Toolbar from './examples/toolbar';
import Separator from './examples/separator';
import SidebarLayout from './examples/sidebar-layout';
import Breadcrumb from './examples/breadcrumb';
import Tabs from './examples/tabs';
import SegmentedControl from './examples/segmented-control';
import Steps from './examples/steps';
import Pagination from './examples/pagination';
import Input from './examples/input';
import InputGroup from './examples/input-group';
import Textarea from './examples/textarea';
import SearchField from './examples/search-field';
import PasswordInput from './examples/password-input';
import TagInput from './examples/tag-input';
import Select from './examples/select';
import DatePicker from './examples/date-picker';
import Checkbox from './examples/checkbox';
import RadioGroup from './examples/radio-group';
import Switch from './examples/switch';
import Slider from './examples/slider';
import AvatarDemo from './examples/avatar';
import Badge from './examples/badge';
import Card from './examples/card';
import Metric from './examples/metric';
import Table from './examples/table';
import Accordion from './examples/accordion';
import Tooltip from './examples/tooltip';
import Illustration from './examples/illustration';
import Empty from './examples/empty';
import Alert from './examples/alert';
import Dialog from './examples/dialog';
import Drawer from './examples/drawer';
import Progress from './examples/progress';
import Skeleton from './examples/skeleton';
import Spinner from './examples/spinner';
import Toast from './examples/toast';
import { aiProcessDocs } from './ai-process-docs';
import { aiAnswerDocs } from './ai-answer-docs';
import { aiExtrasDocs } from './ai-extras-docs';
import { aiWorkspaceDocs } from './ai-workspace-docs';
import Thinking from './examples/thinking';
import ThoughtChain from './examples/thought-chain';
import ToolCall from './examples/tool-call';
import ToolApproval from './examples/tool-approval';
import StreamingText from './examples/streaming-text';
import Markdown from './examples/markdown';
import CodeBlock from './examples/code-block';
import Sources from './examples/sources';
import Citation from './examples/citation';
import Artifact from './examples/artifact';
import Welcome from './examples/welcome';
import MessageList from './examples/message-list';
import MessageQuote from './examples/message-quote';
import MessageActions from './examples/message-actions';
import Feedback from './examples/feedback';
import MessageBranch from './examples/message-branch';
import Suggestion from './examples/suggestion';
import PermissionPicker from './examples/permission-picker';
import ReasoningPicker from './examples/reasoning-picker';
import ModelPicker from './examples/model-picker';
import ContextUsage from './examples/context-usage';
import FileCard from './examples/file-card';
import Bubble from './examples/bubble';
import Sender from './examples/sender';
import ComposerWorkspace from './examples/composer-workspace';
import ComposerAttachmentsDemo from './examples/composer-attachments';
import Prompts from './examples/prompts';
import Conversations from './examples/conversations';
import Attachments from './examples/attachments';
import ChatAssistant from './examples/chat';
import FilterableTable from './examples/filters';
import FormValidation from './examples/fields';
import Preferences from './examples/toggles';

// 文档内嵌本地人像，复制示例时只保留可替换的图片地址。
const ComposerAttachments = () => createElement(ComposerAttachmentsDemo, { photo: avatarPhoto });
const Avatar = () => createElement(AvatarDemo, { src: avatarPhoto });

const docs = { ...sceneDocs, ...workflowDocs, ...chartDocs, ...coreDocs, ...conversationDocs, ...aiProcessDocs, ...aiAnswerDocs, ...aiExtrasDocs, ...aiWorkspaceDocs, ...feedbackDocs, ...navigationDocs };
type Key = keyof typeof docs;

export type Example = {
  id: string;
  title: string;
  description: string;
  Demo: ComponentType;
};
export type Entry = Example & {
  name: string;
  props: readonly (readonly [string, string, string])[];
};

function group(id: string, title: string, items: [Key, ComponentType][]) {
  return { id, title, items: items.map(([key, Demo]): Entry => {
    const entry = { ...docs[key], id: key, Demo };
    if (!isEnglish) return entry;
    const [label, description] = englishCatalog[key];
    return { ...entry, title: label, description };
  }) };
}

export const groups = [
  group('base', siteText("通用", "General"), [
    ['button', Button],
    ['toolbar', Toolbar],
    ['separator', Separator],
  ]),
  group('navigation', siteText("布局与导航", "Navigation"), [
    ['sidebar-layout', SidebarLayout],
    ['breadcrumb', Breadcrumb],
    ['tabs', Tabs],
    ['segmented-control', SegmentedControl],
    ['steps', Steps],
    ['pagination', Pagination],
  ]),
  group('forms', siteText("数据录入", "Forms"), [
    ['input', Input],
    ['input-group', InputGroup],
    ['textarea', Textarea],
    ['search-field', SearchField],
    ['password-input', PasswordInput],
    ['tag-input', TagInput],
    ['select', Select],
    ['date-picker', DatePicker],
    ['checkbox', Checkbox],
    ['radio-group', RadioGroup],
    ['switch', Switch],
    ['slider', Slider],
  ]),
  group('data', siteText("数据展示", "Data display"), [
    ['avatar', Avatar],
    ['badge', Badge],
    ['card', Card],
    ['metric', Metric],
    ['table', Table],
    ['accordion', Accordion],
    ['tooltip', Tooltip],
    ['empty', Empty],
    ['illustration', Illustration],
  ]),
  group('feedback', siteText("反馈", "Feedback"), [
    ['alert', Alert],
    ['dialog', Dialog],
    ['drawer', Drawer],
    ['progress', Progress],
    ['skeleton', Skeleton],
    ['spinner', Spinner],
    ['toast', Toast],
  ]),
  group('ai', siteText("AI 对话", "AI chat"), [
    ['thinking', Thinking],
    ['thought-chain', ThoughtChain],
    ['tool-call', ToolCall],
    ['tool-approval', ToolApproval],
    ['streaming-text', StreamingText],
    ['markdown', Markdown],
    ['code-block', CodeBlock],
    ['sources', Sources],
    ['citation', Citation],
    ['artifact', Artifact],
    ['welcome', Welcome],
    ['agent-plan', AgentPlan],
    ['inline-edit', InlineEdit],
    ['diff-view', DiffView],
    ['voice-input', VoiceInput],
    ['insight-card', InsightCard],
    ['memory-chips', MemoryChips],
    ['quota-banner', QuotaBanner],
    ['suggestion-banner', SuggestionBanner],
    ['prompts', Prompts],
    ['conversations', Conversations],
    ['message-list', MessageList],
    ['bubble', Bubble],
    ['message-quote', MessageQuote],
    ['message-actions', MessageActions],
    ['feedback', Feedback],
    ['message-branch', MessageBranch],
    ['suggestion', Suggestion],
    ['sender', Sender],
    ['composer-workspace', ComposerWorkspace],
    ['composer-attachments', ComposerAttachments],
    ['model-picker', ModelPicker],
    ['permission-picker', PermissionPicker],
    ['reasoning-picker', ReasoningPicker],
    ['context-usage', ContextUsage],
    ['attachments', Attachments],
    ['file-card', FileCard],
  ]),
  group('charts', siteText("数据可视化", "Charts"), [
    ['line-chart', LineChart],
    ['area-chart', AreaChart],
    ['bar-chart', BarChart],
    ['donut-chart', DonutChart],
    ['rank-chart', RankChart],
    ['funnel-chart', FunnelChart],
    ['heatmap', Heatmap],
    ['activity-calendar', ActivityCalendar],
    ['radar-chart', RadarChart],
    ['scatter-chart', ScatterChart],
    ['sparkline', Sparkline],
  ]),
  group('scenes', siteText("科技动效", "Visual effects"), [
    ['dot-globe', DotGlobe],
    ['particle-wave', ParticleWave],
    ['orbit-core', OrbitCore],
    ['beam-flow', BeamFlow],
  ]),
];

export const entries = groups.flatMap(g => g.items);
export const recipes: (Example & { name: string; related: string[] })[] = [
  { id: 'chat', name: 'ChatAssistant', Demo: ChatAssistant, title: siteText("对话助手", "Chat assistant"), related: ['sender', 'message-list', 'thinking', 'tool-approval', 'streaming-text'], description: siteText("点击问题体验思考、工具调用和流式回答。选择「整理访谈记录」可体验单次授权。所有回复均为本地模拟。", "Choose a prompt to see a simulated tool call and a streaming reply. Summarize interviews to try one-time access.") },
  { id: 'filters', name: 'FilterableTable', Demo: FilterableTable, title: siteText("筛选表格", "Filtered table"), related: ['search-field', 'select', 'table', 'empty'], description: siteText("结合关键词与类型过滤模型，点击重置恢复完整列表。", "Filter by keyword and model type. Reset to restore all rows.") },
  { id: 'fields', name: 'FormValidation', Demo: FormValidation, title: siteText("表单校验", "Validation"), related: ['input-group', 'input', 'textarea'], description: siteText("清空密钥名称，查看关联的错误提示。", "Clear the key name to see the associated error.") },
  { id: 'toggles', name: 'Preferences', Demo: Preferences, title: siteText("偏好设置", "Preferences"), related: ['switch', 'checkbox'], description: siteText("用开关切换即时设置，复选框管理多选项。", "Use switches for immediate changes and checkboxes for multiple selections.") },
];
