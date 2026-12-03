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
