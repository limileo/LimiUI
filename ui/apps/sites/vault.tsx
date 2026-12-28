import { siteText } from '../../language';
import { useState } from 'react';
import { Button, SegmentedControl, Select, Slider } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { ServerArt } from './art';
import { download, jump, Shell, Title, type SiteProps } from './shared';

export const plans = [
  { name:siteText("本地机房", "On premises"), title:siteText("推理与存储都在内网", "Local storage and inference"), intro:siteText("有自建算力和运维团队，希望文档、索引和模型服务在同一网络内运行。", "Run documents, indexes and model services on your network with your own hardware and operations team."), rows:[siteText("内网文件服务器", "Internal file server"),siteText("本地 GPU 集群", "Local GPUs"),siteText("内网统一身份服务", "Single sign-on")], checks:[siteText("核对 GPU 显存、驱动与可用机位", "Review GPU memory, drivers and rack space"),siteText("准备离线依赖镜像和模型升级流程", "Prepare offline images and a model update plan")] },
  { name:siteText("私有云", "Private cloud"), title:siteText("复用已有云上资源", "Use existing cloud resources"), intro:siteText("已有专属云网络，需要复用云端存储、计算资源和现有的组织账户。", "Reuse storage, compute and organization accounts in a dedicated cloud network."), rows:[siteText("私有对象存储", "Private object storage"),siteText("专用计算节点", "Dedicated nodes"),siteText("组织身份与访问策略", "Identity and access policies")], checks:[siteText("列出可用区与专用计算节点配额", "List available zones and compute quotas"),siteText("核对存储桶访问范围和私网连接", "Review bucket permissions and connections")] },
  { name:siteText("混合部署", "Hybrid"), title:siteText("把检索与推理分开", "Separate search and inference"), intro:siteText("文档与索引留在本地，按业务规则筛选可交给云端模型处理的内容。", "Keep documents and indexes on site. Decide which fields cloud models can process."), rows:[siteText("内网文档与向量库", "Local files and vector index"),siteText("本地模型与云端服务", "Local and cloud models"),siteText("统一网关与请求审计", "Shared gateway and audit log")], checks:[siteText("确定允许传出内网的字段清单", "List fields approved for external processing"),siteText("测试外部服务不可用时的本地回退", "Test local fallback when cloud services are down")] },
];
const sources = [siteText("项目文档", "Project docs"),siteText("客服知识库", "Support"),siteText("研发资料", "Engineering")];
const dataQuestions = [siteText("选出十份常用项目文档，确认负责人和更新周期", "Choose ten project files and assign owners and review dates"),siteText("整理历史问答与标准答案，标记逾期内容", "Review past questions and answers for outdated content"),siteText("确认代码仓库范围，排除凭据和构建产物", "Define repository scope and exclude credentials and builds")];

export function Vault(props: SiteProps) {
  const [name, choose] = useState(plans[0].name);
  const [users, scale] = useState(200);
  const [source, select] = useState(0);
  const plan = plans.find(p=>p.name===name)!;
  const checklist = [...plan.checks, dataQuestions[source], siteText("按 ", "Plan a pilot for ")+Math.ceil(users*.1)+siteText(" 人同时使用准备首轮试点，记录首字延迟和失败率", " concurrent users. Track first-token latency and errors"),siteText("用不同角色测试跨部门文档访问边界", "Test cross-team access with different roles")];
  const downloadPlan = () => download('Limi Vault · '+plan.name+siteText("评估清单.md", "Checklist.md"), [
    '# '+plan.name+siteText("评估清单", "Checklist"),siteText("使用人数　", "Team size ")+users+siteText(" 人", " people"),siteText("资料范围　", "Scope ")+sources[source],plan.title,plan.intro,
    siteText("## 架构建议", "## Architecture"),plan.rows.join(' · '),siteText("## 试点准备", "## Pilot setup"),checklist.map(t=>'- [ ] '+t).join('\n'),
    siteText("试点人数按团队的 10% 估算，实际并发以压测为准。", "The pilot estimates 10% of the team. Verify capacity with load tests."),
  ].join('\n\n'));
  const configure = () => jump('vault-plan');
  return <Shell {...props} id="vault" action={siteText("定制清单", "Customize")} onAction={configure}
    links={[['vault-arch',siteText("部署方案", "Deployment")],['vault-plan',siteText("评估清单", "Checklist")]]} endTitle={siteText("准备好第一轮试点。", "Plan your first pilot.")}
    questions={[
      [siteText("没有自建机房可以使用吗？", "Do I need a data center?"),siteText("可以先评估私有云方案，确认现有虚拟网络、算力配额和存储位置，再决定是否需要新增本地设备。", "Start with your private cloud. Check network, compute and storage before buying local equipment.")],
      [siteText("混合部署会把哪些内容发往云端？", "What goes to the cloud?"),siteText("由你配置的路由和字段规则决定。评估时先梳理允许使用的资料和外发字段，再用测试数据核对实际请求。", "Your routing and field policies decide. List allowed sources and fields, then verify requests with test data.")],
      [siteText("清单中的人数如何计算？", "How is pilot size calculated?"),siteText("按使用人数的 10% 生成试点样本。这只是第一轮验证的起点，实际容量需要结合模型大小、上下文长度与压测结果评估。", "Start with 10% of users. Adjust capacity based on model size, context length and load tests.")],
    ]}>
    <section className="ls-vault-band">
      <div className="ls-width ls-split">
        <div className="ls-copy">
          <small className="ls-kicker">Limi Vault　/　Private AI</small>
          <h1>{siteText("让 AI 读懂业务，", "Private AI.")}<br/>{siteText("把资料留在内网。", "Local data.")}</h1>
          <p>{siteText("从文档检索到模型推理，按团队的网络环境和访问权限，规划自己的企业知识库。", "Plan a knowledge base around your network and access policies, from search to inference.")}</p>
          <div className="ls-actions">
            <Button size="hero" onClick={configure}>{siteText("获取评估清单", "Get checklist")}<Icon name="arrow" animated/></Button>
            <button type="button" className="ls-text" onClick={()=>jump('vault-arch')}>{siteText("比较部署方式", "Compare options")}<Icon name="down" size={16} animated/></button>
          </div>
        </div>
        <ServerArt/>
      </div>
      <div className="ls-width ls-vault-index">{[siteText("文档接入", "Connect files"),siteText("语义检索", "Search"),siteText("模型推理", "Inference"),siteText("权限审计", "Audit")].map((text,i)=>
        <span key={text}><i>0{i+1}</i>{text}</span>)}</div>
    </section>
    {!props.showcase && <>
      <section className="ls-section ls-width" id="vault-arch" tabIndex={-1}>
        <div className="ls-between">
          <Title kicker="Architecture">{siteText("选择你的部署环境", "Choose a deployment")}</Title>
          <SegmentedControl label={siteText("部署环境", "Environment")} value={name} onChange={choose} options={plans.map(p=>({label:p.name,value:p.name}))}/>
        </div>
        <div className="ls-deploy" key={name}>
          <div><h3>{plan.title}</h3><p>{plan.intro}</p>
            <button className="ls-text" onClick={configure}>{siteText("使用此方案", "Use this plan")}<Icon name="arrow" size={16} animated/></button></div>
          <dl>{[siteText("数据存储", "Storage"),siteText("模型推理", "Inference"),siteText("访问控制", "Access")].map((item,i)=><div key={item}><dt>{item}</dt><dd>{plan.rows[i]}</dd></div>)}</dl>
        </div>
      </section>
      <section className="ls-section ls-width ls-config" id="vault-plan" tabIndex={-1}>
        <div>
          <Title kicker="Deployment checklist" description={siteText("选择部署方式和资料类型，评估清单会同步更新。", "Your checklist updates with the deployment and data scope.")}>{siteText("生成试点评估清单", "Build a pilot checklist")}</Title>
          <label>{siteText("部署方式", "Deployment")}<Select aria-label={siteText("清单部署方式", "Checklist deployment")} value={name} onChange={e=>choose(e.target.value)}>
            {plans.map(p=><option key={p.name}>{p.name}</option>)}</Select></label>
          <label>{siteText("资料范围", "Data scope")}<Select aria-label={siteText("资料范围", "Data scope")} value={source} onChange={e=>select(Number(e.target.value))}>
            {sources.map((s,i)=><option key={s} value={i}>{s}</option>)}</Select></label>
          <div className="ls-between"><span>{siteText("使用人数", "Team size")}</span><strong>{users} {siteText("人", "people")}</strong></div>
          <Slider value={users} onValueChange={scale} min={20} max={2000} step={20} aria-label={siteText("使用人数", "Team size")}/>
        </div>
        <div className="ls-paper squircle">
          <small className="ls-kicker">Limi Vault　/　01</small>
          <h3>{plan.name} · {sources[source]}</h3>
          <ul>{checklist.map(item=><li key={item}><Icon name="check" size={16}/>{item}</li>)}</ul>
          <Button size="lg" onClick={downloadPlan}><Icon name="download" animated size={16}/>{siteText("下载评估清单", "Download checklist")}</Button>
        </div>
      </section>
    </>}
  </Shell>;
}
