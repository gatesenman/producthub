import test from 'node:test'
import assert from 'node:assert/strict'
import { productDedupKey } from '../../src/server/util.ts'

const key = (url) => productDedupKey({ name: 'x', url })

test('App Store：不同 id 的应用是不同产品，同一应用不同地区/名称写法是同一产品', () => {
  assert.notEqual(key('https://apps.apple.com/us/app/foo/id111'), key('https://apps.apple.com/us/app/bar/id222'))
  assert.equal(key('https://apps.apple.com/us/app/foo/id111'), key('https://apps.apple.com/us/app/foo/id111?mt=8'))
  assert.equal(key('https://apps.apple.com/us/app/foo/id111'), 'url:apps.apple.com/id111')
})

test('Google Play：按 id 参数区分应用', () => {
  assert.notEqual(key('https://play.google.com/store/apps/details?id=com.a'), key('https://play.google.com/store/apps/details?id=com.b'))
  assert.equal(key('https://play.google.com/store/apps/details?id=com.A&hl=en'), key('https://play.google.com/store/apps/details?id=com.a&utm_source=x'))
})

test('Hacker News：按 item id 区分', () => {
  assert.notEqual(key('https://news.ycombinator.com/item?id=1'), key('https://news.ycombinator.com/item?id=2'))
})

test('GitHub 等原有行为不变：owner/repo 为一个产品，子路径并入同一产品', () => {
  assert.equal(key('https://github.com/a/b'), 'url:github.com/a/b')
  assert.equal(key('https://github.com/a/b/issues'), 'url:github.com/a/b')
  assert.notEqual(key('https://github.com/a/b'), key('https://github.com/c/d'))
})

test('Chrome 应用店：扩展 id 区分不同扩展', () => {
  const a = 'https://chrome.google.com/webstore/detail/foo/' + 'a'.repeat(32)
  const b = 'https://chrome.google.com/webstore/detail/bar/' + 'b'.repeat(32)
  assert.notEqual(key(a), key(b))
  assert.equal(key(a), key('https://chrome.google.com/webstore/detail/foo-renamed/' + 'a'.repeat(32)))
})

test('Hugging Face：同一 owner 的不同 Space/Dataset 是不同产品；模型路径保持不变', () => {
  assert.notEqual(key('https://huggingface.co/spaces/own/s1'), key('https://huggingface.co/spaces/own/s2'))
  assert.notEqual(key('https://huggingface.co/datasets/own/d1'), key('https://huggingface.co/datasets/own/d2'))
  assert.equal(key('https://huggingface.co/spaces/own/s1/tree/main'), key('https://huggingface.co/spaces/own/s1'))
  assert.equal(key('https://huggingface.co/own/model1'), 'url:huggingface.co/own/model1')
})
