import test from 'node:test'
import assert from 'node:assert/strict'
import { stripHtml, decodeEntities } from '../../src/server/util.ts'

test('只解码一次：&amp;lt; 应得到字面量 &lt;，而不是 <', () => {
  assert.equal(stripHtml('<p>5 &amp;lt; 6</p>'), '5 &lt; 6')
  assert.equal(stripHtml('Tom &amp;amp; Jerry'), 'Tom &amp; Jerry')
})

test('数字实体与常见命名实体被正确解码', () => {
  assert.equal(stripHtml('<b>it&#8217;s</b> &#x2014; ok&hellip;'), 'it’s — ok…')
  assert.equal(stripHtml('a&nbsp;b &quot;q&quot; &#39;s&#39;'), 'a b "q" \'s\'')
})

test('脚本/样式/标签被去除并压缩空白，未知实体原样保留', () => {
  assert.equal(stripHtml('<style>p{}</style><script>alert(1)</script><p>Hello\n  <i>world</i></p>'), 'Hello world')
  assert.equal(stripHtml('x &unknownentity; y'), 'x &unknownentity; y')
  assert.equal(decodeEntities('&#0; &#1114112;'), '&#0; &#1114112;')
})
