import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

const bridge = await readFile(new URL('../public/html-embed.js', import.meta.url), 'utf8')

test('the embed reports the full document height even when the body undercounts the bottom', () => {
  const messages = []
  const observed = new Set()
  let height = 832.25
  let reportResize
  const root = {
    classList: { contains: name => name === 'embedded' },
    getBoundingClientRect: () => ({ bottom: height })
  }
  const body = {
    getBoundingClientRect: () => ({ height: 815, bottom: 815 })
  }
  const parent = { postMessage: message => messages.push(message) }

  runInNewContext(bridge, {
    ResizeObserver: class {
      constructor (callback) { reportResize = callback }
      observe (element) { observed.add(element) }
    },
    document: { documentElement: root, body, querySelector: () => null, addEventListener () {} },
    window: { parent, location: { origin: 'http://localhost' }, scrollY: 0, addEventListener () {} }
  })

  assert.equal(messages.at(-1).value, 833)
  assert.ok(observed.has(root))
  height = 810
  reportResize()
  assert.equal(messages.at(-1).value, 815)
})

test('section guides remeasure heading positions after a reading mode change', () => {
  const messages = []
  let top = 480
  let resize
  const root = { classList: { contains: () => true }, getBoundingClientRect: () => ({ bottom: 900 }) }
  const sections = ['intro', 'demo'].map((id, i) => ({
    id, dataset: { nav: id }, getBoundingClientRect: () => ({ top: i * top })
  }))
  runInNewContext(bridge, {
    ResizeObserver: class {
      constructor (callback) { resize = callback }
      observe () {}
    },
    document: { documentElement: root, body: root, querySelector: () => null, querySelectorAll: () => sections, addEventListener () {} },
    window: { parent: { postMessage: message => messages.push(message) }, location: { origin: 'http://localhost' }, scrollY: 0, addEventListener () {} }
  })
  assert.equal(messages.at(-1).value.parentToc, true)
  assert.equal(messages.at(-1).value.items[1].top, 480)
  top = 260
  resize()
  assert.equal(messages.at(-1).value.items[1].top, 260)
})
