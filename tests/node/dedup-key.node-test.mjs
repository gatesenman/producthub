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
