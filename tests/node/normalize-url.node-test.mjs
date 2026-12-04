import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeUrl, productDedupKey, hostOf } from '../../src/server/util.ts'

test('非 http(s) 协议返回 null，不生成 host:ftp / host:b.com 这样的脏 key', () => {
  for (const u of ['ftp://files.example.com/x', 'mailto:a@b.com', 'javascript:alert(1)', 'file:///etc/passwd', 'data:text/html,hi', 'tel:+8613800000000', 'sftp://h/x']) {
    assert.equal(normalizeUrl(u), null, u)
    assert.equal(hostOf(u), null, u)
  }
  assert.equal(productDedupKey({ name: 'Acme Tool', url: 'ftp://files.example.com/x' }), 'name:acmetool')
})

test('无协议、协议相对、大写协议、带端口的写法照常规范化', () => {
  assert.equal(normalizeUrl('example.com/x'), 'https://example.com/x')
  assert.equal(normalizeUrl('//example.com/x'), 'https://example.com/x')
  assert.equal(normalizeUrl('HTTP://WWW.Example.COM/a/'), 'https://example.com/a')
  assert.equal(normalizeUrl('example.com:8080/x'), 'https://example.com:8080/x')
  assert.equal(normalizeUrl('localhost:3000'), 'https://localhost:3000')
})

test('查询参数顺序不同的同一链接规范化结果相同，跟踪参数仍被剔除', () => {
  assert.equal(normalizeUrl('https://example.com/search?b=2&a=1'), normalizeUrl('https://example.com/search?a=1&b=2'))
  assert.equal(normalizeUrl('https://example.com/search?b=2&utm_source=x&a=1&fbclid=z'), 'https://example.com/search?a=1&b=2')
  assert.equal(normalizeUrl('https://example.com/?utm_medium=m'), 'https://example.com')
})

test('同一个应用的 Play 链接换参数顺序，规范化与 dedup key 都一致', () => {
  const a = 'https://play.google.com/store/apps/details?id=com.a&hl=en'
  const b = 'https://play.google.com/store/apps/details?hl=en&id=com.a'
  assert.equal(normalizeUrl(a), normalizeUrl(b))
  assert.equal(productDedupKey({ name: 'x', url: a }), productDedupKey({ name: 'x', url: b }))
})
