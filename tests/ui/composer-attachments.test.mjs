import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { ComposerAttachments, Sender } from '../../build/ui/package/index.js';
import { AIComposer } from '../../build/ui/package/blocks.js';

const pdf = { id: 'a', name: '简报.pdf' };
const noop = () => {};
const sender = { defaultValue: '总结一下', onSubmit: noop };
const sendButton = html => html.match(/<button[^>]*aria-label="发送"[^>]*>/)[0];

test('ComposerAttachments hides an empty strip, renders images and identifies document types', () => {
  assert.equal(render(h(ComposerAttachments, { items: [] })), '');
  const html = render(h(ComposerAttachments, {
    items: [pdf, { id: 'b', name: '照片.png', src: '/local.png' }, { id: 'c', name: '表格.XLSX' }],
    onOpen: noop, onRemove: noop,
  }));
  assert.match(html, /data-limi-icon="file-pdf"/);
  assert.match(html, /data-limi-icon="file-xls"/);
  assert.match(html, /<img [^>]*src="\/local.png"/);
  assert.match(html, /aria-label="打开 简报.pdf"/);
  assert.match(html, /aria-label="移除 照片.png"/);
});

test('Attachment progress stays finite and follows the frame, retry is scoped to errors', () => {
  const tile = item => render(h(ComposerAttachments, { items: [{ ...pdf, ...item }], onRetry: noop }));
  for (const progress of [-8, NaN, Infinity, 0]) {
    assert.match(tile({ progress }), /aria-valuenow="0"/);
  }
  assert.match(tile({ progress: 34.7 }), /stroke-dashoffset="65"/);
  assert.match(tile({ progress: 160, state: 'uploading' }), /aria-valuenow="100"/);
  assert.match(tile({ state: 'waiting' }), /aria-valuetext="等待上传"/);
  assert.match(tile({ state: 'error' }), /aria-label="重试 简报.pdf"/);
  assert.doesNotMatch(tile({ state: 'ready' }), /role="progressbar"|aria-label="重试/);
});

test('Sender gates sending on readiness, even after all bytes transferred', () => {
  const button = item => sendButton(render(h(Sender, { ...sender, attachments: { items: [{ ...pdf, ...item }] } })));
  for (const state of ['waiting', 'uploading', 'error']) assert.match(button({ state, progress: 100 }), /disabled/);
  assert.match(button({ progress: 99 }), /disabled/);
  assert.doesNotMatch(button({ progress: 100 }), /disabled/);
  assert.doesNotMatch(button({ state: 'ready' }), /disabled/);
  assert.doesNotMatch(render(h(Sender, sender)), /type="file"/);
});

test('AIComposer uses one picker with both tile and list layouts, keeping context and queue guards', () => {
  const queue = { items: [{ ...pdf, state: 'ready' }] };
  const composer = props => render(h(AIComposer, { ...sender, onFiles: noop, accept: '.pdf', queue, ...props }));
  const tiles = composer({});
  const list = composer({ attachmentLayout: 'list' });
  for (const html of [tiles, list]) {
    assert.equal(html.match(/type="file"/g).length, 1);
    assert.match(html, /accept=".pdf"/);
    assert.doesNotMatch(sendButton(html), /disabled/);
  }
  assert.match(tiles, /aria-label="消息附件"/);
  assert.doesNotMatch(tiles, /aria-label="文件队列"/);
  assert.match(list, /aria-label="文件队列"/);
  assert.doesNotMatch(list, /aria-label="消息附件"/);
  assert.match(sendButton(composer({ context: { used: 11, limit: 10 } })), /disabled/);
  assert.match(sendButton(composer({ queue: { items: [{ ...pdf, state: 'error' }] } })), /disabled/);
});
