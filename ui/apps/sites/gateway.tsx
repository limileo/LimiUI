import { siteText } from '../../language';
import { useState } from 'react';
import { Button, DotGlobe, SegmentedControl, Select, Slider } from '@/components/ui';
import { Icon, type IconName } from '@/components/ui/icons';
import { download, jump, Shell, Title, type SiteProps } from './shared';

const models = [
  { name: 'Atlas Pro', id: 'atlas-pro', group: siteText("通用", "General"), price: 8, use: siteText("长文档分析与复杂推理", "Long documents and complex reasoning"), icon: 'globe', question: siteText("用一句话解释什么是向量。", "Explain a vector in one sentence."), answer: siteText("向量是一个有大小和方向的量。", "A vector has magnitude and direction.") },
  { name: 'Nova Flash', id: 'nova-flash', group: siteText("通用", "General"), price: 2, use: siteText("高频问答与实时翻译", "Quick answers and live translation"), icon: 'pulse', question: siteText("把「早上好」译为英文。", "Translate “Buenos días” to English."), answer: 'Good morning.' },
  { name: 'Mono Code', id: 'mono-code', group: siteText("编程", "Coding"), price: 5, use: siteText("代码补全与单元测试", "Code completion and unit tests"), icon: 'code', question: siteText("用 JS 写一个求和函数。", "Write a sum function in JS."), answer: 'const sum = (a, b) => a + b;' },
  { name: 'Orbit Math', id: 'orbit-math', group: siteText("推理", "Reasoning"), price: 12, use: siteText("数学计算与逻辑推演", "Math and logic"), icon: 'scatter', question: siteText("1 到 100 的整数相加等于多少？", "What is the sum of 1 through 100?"), answer: '100 × 101 ÷ 2 = 5050。' },
] satisfies { name: string; id: string; price: number; use: string; group: string; icon: IconName; question: string; answer: string }[];

export function Gateway(props: SiteProps) {
  const [model, setModel] = useState(models[0]);
  const [language, setLanguage] = useState('Python');
  const [group, setGroup] = useState(siteText("全部", "All"));
  const [response, setResponse] = useState(false);
  const [paused, setPaused] = useState(false);
  const [volume, setVolume] = useState(25);
  const [copied, setCopied] = useState('');
  const endpoint = 'https://api.example.com/v1/chat/completions';
  const payload = { model: model.id, messages: [{ role: 'user', content: model.question }] };
  const request = language === 'Python' ? [
    'import os, requests',
    '',
    'reply = requests.post("'+endpoint+'",',
    '    headers={"Authorization": "Bearer " + os.environ["LIMI_API_KEY"]},',
    '    json={',
    '        "model": "' + model.id + '",',
    '        "messages": ' + JSON.stringify(payload.messages),
    '    })',
    'print(reply.json())',
  ].join('\n') : [
    'curl '+endpoint+' '+String.fromCharCode(92),
    '  -H "Authorization: Bearer $LIMI_API_KEY" '+String.fromCharCode(92),
    '  -H "Content-Type: application/json" '+String.fromCharCode(92),
    "  -d '"+JSON.stringify(payload)+"'",
  ].join('\n');
  const code = response ? JSON.stringify({ model: model.id, choices: [{ message: { role: 'assistant', content: model.answer } }] }, null, 2) : request;
  function selectModel(id: string) {
    setModel(models.find(m => m.id === id)!);
    setResponse(false);
    setCopied('');
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(''), 1600);
    } catch {
      download(model.id + (response ? '.json' : language === 'Python' ? '.py' : '.sh'), code, 'text/plain');
    }
  }
  const demo = () => jump('gateway-demo');
  return <Shell {...props} id="gateway" action={siteText("体验接口", "Try API")} onAction={demo}
    links={[['gateway-models',siteText("模型广场", "Models")], ['gateway-demo',siteText("接入示例", "Examples")], ['gateway-cost',siteText("费用估算", "Pricing")]]}
    endTitle={siteText("从第一条请求开始。", "Make your first request.")}
    questions={[
      [siteText("需要先申请 API 密钥吗？", "Do I need an API key?"),siteText("查看示例无需密钥。这里展示的是本地模拟响应，不会向外发送请求。", "No key is needed for this local simulation. It sends no external requests.")],
      [siteText("如何连接自己的服务？", "How do I connect my service?"),siteText("复制请求后，将 api.example.com 换成实际服务地址，并在服务端设置 LIMI_API_KEY。模型标识按服务商提供的名称填写。", "Copy the request and replace api.example.com with your endpoint. Set LIMI_API_KEY on your server and use your provider’s model ID.")],
      [siteText("费用是如何计算的？", "How is pricing estimated?"),siteText("这里以百万 tokens 为一个计价单位，输入与输出使用同一示例单价。实际服务可以在 models 数据中单独设置计价规则。", "The demo uses a single rate per million input or output tokens. Customize pricing in the model data.")],
    ]}>
    <section className="ls-gateway-hero">
      <DotGlobe className="ls-world" paused={props.showcase || paused} speed={.55}/>
      <div className="ls-width ls-gateway-lead">
        <div className="ls-kicker">Unified AI Gateway</div>
        <h1>{siteText("一个接口，连接全球模型", "One API for every model")}</h1>
        <p>{siteText("在同一套 API 中切换推理、编程与对话模型，统一管理用量和成本。", "Switch between reasoning, coding and chat models. Track usage and costs in one place.")}</p>
        <div className="ls-actions"><Button size="hero" onClick={()=>{setResponse(true);demo();}}>{siteText("运行示例", "Run example")}<Icon name="arrow" animated /></Button>
          <Button variant="secondary" size="hero" onClick={() => jump('gateway-models')}>{siteText("浏览模型", "Browse models")}</Button>
        </div>
        <div className="ls-model-strip">{models.map(m =>
          <button key={m.id} aria-pressed={m === model} onClick={() => selectModel(m.id)}>
            <Icon name={m.icon} size={22} animated />{m.name}
          </button>)}
        </div>
      </div>
      <div className="ls-terminal squircle" id="gateway-demo" tabIndex={-1}>
        <div className="ls-terminal-top">
          <SegmentedControl label={siteText("请求语言", "Language")} value={language} onChange={v=>{setResponse(false);setLanguage(v);}}
            options={['Python','cURL'].map(label => ({ label, value: label }))}/>
          <button className="ls-text" onClick={copy}><Icon name={copied === code ? 'check' : 'copy'} size={15} animated/>
            <span aria-live="polite">{copied === code ? siteText("已复制", "Copied") : siteText("复制", "Copy")}</span></button>
        </div>
        <pre key={code} tabIndex={0} aria-label={response ? siteText("示例响应", "Sample response") : siteText("请求代码", "Request code")}><code>{code.split('\n').map((line,i) =>
          <span key={i}><i aria-hidden>{i+1}</i>{line.split(/("[^"]*")/).map((part,j) => j%2 ? <b key={j}>{part}</b> : part)}{'\n'}</span>)}</code></pre>
        <div className="ls-terminal-bottom">
          <Select aria-label={siteText("示例模型", "Sample models")} value={model.id} onChange={e => selectModel(e.target.value)}>
            {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
          <span role="status">{response ? siteText("200 OK · 模拟响应", "200 OK · Sample") : siteText("本地演示", "Local demo")}</span>
          <Button onClick={() => setResponse(!response)}><Icon name={response ? 'code' : 'play'} size={15}/>{response ? siteText("查看请求", "View request") : siteText("模拟运行", "Simulate")}</Button>
        </div>
      </div>
      {!props.showcase && <button className="ls-icon ls-pause squircle" aria-label={paused ? siteText("继续地球动画", "Resume globe") : siteText("暂停地球动画", "Pause globe")} onClick={() => setPaused(!paused)}>
        <Icon name={paused ? 'play' : 'pause'} size={16} /></button>}
    </section>
    {!props.showcase && <>
      <section className="ls-section ls-width" id="gateway-models" tabIndex={-1}>
        <div className="ls-between"><Title kicker="Model catalog">{siteText("按任务选择模型", "Find a model for your task")}</Title>
          <SegmentedControl label={siteText("模型用途", "Use case")} value={group} onChange={setGroup} options={[siteText("全部", "All"),siteText("通用", "General"),siteText("编程", "Coding"),siteText("推理", "Reasoning")].map(label=>({label,value:label}))}/>
        </div>
        <div className="ls-model-list">{models.filter(m=>group===siteText("全部", "All") || m.group===group).map(m=>
          <div key={m.id}><strong><Icon name={m.icon} size={24}/>{m.name}</strong>
            <span>{m.use}</span><span>¥{m.price} {siteText("/ 百万 tokens", "/ million tokens")}</span>
            <Button variant="ghost" onClick={()=>{selectModel(m.id);demo()}}>{siteText("试用", "Try")}<Icon name="arrow" animated size={15}/></Button>
          </div>)}</div>
      </section>
      <section className="ls-section ls-width ls-cost" id="gateway-cost" tabIndex={-1}>
        <Title kicker="Pricing" description={siteText("按每百万 tokens 的示例单价估算，不含其他服务费。", "Based on sample rates per million tokens. Other fees excluded.")}>{siteText("每月要花多少？", "Monthly estimate")}</Title>
        <div className="ls-paper squircle">
          <Select aria-label={siteText("估算模型", "Model")} value={model.id} onChange={e=>selectModel(e.target.value)}>
            {models.map(m => <option key={m.id} value={m.id}>{m.name} · ¥{m.price} {siteText("/ 百万 tokens", "/ million tokens")}</option>)}
          </Select>
          <div className="ls-between"><span>{siteText("月用量", "Monthly usage")}</span><strong>{volume} {siteText("百万 tokens", "million tokens")}</strong></div>
          <Slider min={1} max={100} aria-label={siteText("月用量（百万 tokens）", "Monthly usage in millions of tokens")} value={volume} onValueChange={setVolume}/>
          <div className="ls-between"><span>{siteText("预计月费", "Estimated cost")}</span><output>¥{volume * model.price}</output></div>
        </div>
      </section>
    </>}
  </Shell>;
}
