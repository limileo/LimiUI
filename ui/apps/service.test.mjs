import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApp } from './server.mjs';
import { sampleDocs, interviewTopics, answer, localEvents } from './engine.mjs';

const mode = readFileSync(new URL('./mode.txt',import.meta.url), 'utf8').trim();
const dir = fileURLToPath(new URL('./public/', import.meta.url));
const question = '讲个设计师笑话';
const chat = { mode: 'chat', question, docs: [], revision: 0, style: 'brief' };
const research = { ...chat, mode: 'research', question: '优先改什么？', docs: sampleDocs() };
const approval = { ...research, approved: true, docs: research.docs.map(({id,title}) => ({id,title})) };
async function listen(t, server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.close(); server.closeAllConnections(); });
  return 'http://127.0.0.1:' + server.address().port;
}
function post(url, path, data, origin = url) {
  return fetch(url + '/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(data) });
}
const parse = async res => (await res.text()).trim().split('\n').map(line => JSON.parse(line));
test('独立预览只开放 public，限制来源与模板类型', async t => {
  const url = await listen(t, createApp({dir, mode}));
  assert.equal((await fetch(url + '/')).status, 200);
  assert.equal((await fetch(url + '/server.mjs')).status, 404);
  assert.equal((await fetch(url + '/mode.txt')).status, 404);
  assert.deepEqual(await (await fetch(url + '/api/config')).json(), {connected:false, mode});
  assert.equal((await post(url,'chat',chat, 'http://localhost:13174')).status, 403);
  assert.equal((await post(url,'chat',mode === 'chat' ? research : chat)).status, 400);
});

test('本地流式输出可中途退出，停止后不再产生事件', async () => {
  const abort = new AbortController();
  const iter = localEvents(mode === 'research' ? research : chat, abort.signal);
  assert.equal((await iter.next()).value.type, 'text');
  abort.abort();
  assert.equal((await iter.next()).done, true);
});
if (mode === 'chat') {
  test('写作示例按回答模式和版本生成文稿，行动清单沿用输入内容', () => {
    const coffee = { ...chat, question: '山野咖啡春日上新' };
    assert.match(answer(coffee), /把春天装进杯子/);
    assert.doesNotMatch(answer(coffee), /第一周排期/);
    assert.match(answer({ ...coffee, style: 'detail' }), /第一周排期/);
    assert.match(answer({ ...coffee, revision: 1 }), /沿着花香去散步/);
    assert.match(answer({ ...chat, question: '整理成行动清单：确认路线，发布预告。' }), /- 确认路线\n- 发布预告/);
  });
  test('对话逐块响应，结束事件唯一', async t => {
    const url = await listen(t,createApp({dir,mode}));
    const results = await parse(await post(url,'chat',chat));
    assert.equal(results.at(-1).type,'done');
    assert.ok(results.length > 2 && results.slice(0,-1).every(event => event.type === 'text'));
    assert.equal(results.map(r => r.value).join(''),answer(chat));
  });
}
if (mode === 'research') {
  test('示例报告按访谈内容关联到对应原文，数量与结论相符', () => {
    const topics = interviewTopics(research.docs);
    assert.deepEqual(topics.map(t => t.ids.length), [5, 3]);
    assert.deepEqual(topics[1].ids, ['interview-2', 'interview-5', 'interview-7']);
    assert.deepEqual(topics.flatMap(t => t.ids).sort(), research.docs.map(d => d.id));
    assert.match(answer(research), /5 人.*3 人/);
    const sharing = answer({ ...research, question: '如何导出访谈记录？', style: 'detail' });
    assert.match(sharing, /导出到分享/);
    assert.doesNotMatch(sharing, /搜索入口/);
    const onlyExport = research.docs.filter(d => topics[1].ids.includes(d.id));
    assert.deepEqual(interviewTopics(onlyExport).map(t => t.ids.length), [0, 3]);
  });
  test('授权阶段不接受原文，拒绝、缺失、超时与更改范围均阻止生成', async t => {
    const url = await listen(t, createApp({dir,mode}));
    assert.equal((await post(url,'approve',{...research,approved:true})).status,403);
    assert.equal((await post(url,'approve',{...approval,approved:false})).status,403);
    assert.equal((await post(url,'chat',research)).status,403);
    for (const delta of [{question:'其他问题'},{docs:research.docs.slice(1)}]) {
      const {ticket} = await (await post(url,'approve',approval)).json();
      assert.equal((await post(url,'chat',{...research,...delta,ticket})).status,403);
    }
    const expired = await listen(t, createApp({dir,mode,ttl:0}));
    const {ticket} = await (await post(expired,'approve',approval)).json();
    assert.equal((await post(expired,'chat',{...research,ticket})).status,403);
  });
  test('并发双击只执行一次，返回的结论对应八份示例资料', async t => {
    const url = await listen(t, createApp({dir,mode}));
    const {ticket} = await (await post(url,'approve',approval)).json();
    const both = await Promise.all([1,2].map(()=>post(url,'chat',{...research,ticket})));
    assert.deepEqual(both.map(r=>r.status).sort(),[200,403]);
    const events = await parse(both.find(r => r.ok));
    assert.equal(events.at(-1).type,'done');
    assert.match(events.map(e => e.value).join(''),/5 人.*3 人/);
    assert.equal((await post(url,'chat',{...research,ticket})).status,403);
  });
  test('本地文本摘录标注对应来源，超限时不发送至模型', async t => {
    const docs = [...research.docs.slice(0,2),{id:'r', title:'调研.txt',excerpt:'需要补充日历组件。'}];
    assert.match(answer({...research,docs,question:'日历组件'}), /\[3\] 需要补充日历组件/);
    const url = await listen(t, createApp({dir,mode}));
    const {ticket} = await (await post(url,'approve',approval)).json();
    assert.equal((await post(url,'chat',{...research,ticket,docs:research.docs.map(d=>({...d,excerpt:'a'.repeat(6500)}))})).status,413);
  });
}
test('本机模拟上游的分片中文、完成、截断和断线，凭据不返给客户端', async t => {
  let finished = 'stop';
  const requests = [];
  const fixture = await listen(t, createServer(async (req,res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    requests.push(JSON.parse(body));
    res.writeHead(200,{'Content-Type':'text/event-stream'});
    const data = Buffer.from('data: {"choices":[{"delta":{"content":"你好"}}]}\r\n\r\n');
    const cut = data.indexOf('你')+1;
    res.write(data.subarray(0,cut));
    setImmediate(() => {
      res.write(data.subarray(cut));
      if (finished) res.write('data: ' + JSON.stringify({choices:[{finish_reason:finished}]}) + '\n\ndata: [DONE]\n\n');
      res.end();
    });
  }));
  const config = {url:fixture,key:'local-fixture-only',model:'unit-test'};
  const url = await listen(t, createApp({dir,config,mode}));
  assert.deepEqual(await (await fetch(url + '/api/config')).json(), {connected:true,mode});
  for (finished of ['stop',undefined,'length']) {
    const data = mode === 'research' ? {...research,...await (await post(url,'approve',approval)).json()} : chat;
    const result = await parse(await post(url,'chat',data));
    assert.equal(result[0].value,'你好');
    assert.equal(result.at(-1).type,finished === 'stop' ? 'done' : 'error');
    assert.ok(!JSON.stringify(result).includes(config.key));
  }
  assert.equal(requests.length,3);
  assert.ok(requests.every(r => r.stream && r.model === 'unit-test'));
  if (mode === 'research') assert.ok(requests[0].messages.at(-1).content.includes(research.docs[2].excerpt));
});
