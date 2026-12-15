(() => {
  const root = document.documentElement
  if (window === window.parent || !root.classList.contains('embedded')) return

  const channel = 'portfolio:html/v1'
  const parentOrigin = window.location.origin
  const send = (type, value) => window.parent.postMessage({ channel, type, value }, parentOrigin)
  const pageTop = element => Math.round(element.getBoundingClientRect().top + window.scrollY)
  const toc = document.querySelector('[data-guide-toc]')
  let parentToc = false

  function linkTarget (link) {
    if (!link?.hash || link.target) return null
    try {
      return document.getElementById(decodeURIComponent(link.hash.slice(1)))
    } catch {
      return null
    }
  }

  const targets = [...(toc?.querySelectorAll('a[href^="#"]') ?? [])].flatMap(link => {
    const target = linkTarget(link)
    return target ? [{ target, text: link.innerText.trim() }] : []
  })

  // Some guides label sections directly instead of linking from a static TOC.
  if (!toc && root.classList.contains('section-guide')) {
    for (const target of document.querySelectorAll('section[id][data-nav]')) {
      targets.push({ target, text: target.dataset.nav.trim() })
    }
    parentToc = true
  }

  function reportLayout () {
    // Collapsed bottom margins can extend past the body box. Read the root
    // box as well so the embedded document has no leftover scroll range.
    const bottom = Math.max(root.getBoundingClientRect().bottom, document.body.getBoundingClientRect().bottom)
    send('height', Math.ceil(bottom + window.scrollY))
    if (targets.length < 2) return
    const items = targets.map(({ target, text }) => ({ id: target.id, text, top: pageTop(target) }))
      .sort((a, b) => a.top - b.top)
    send('sections', { items, parentToc })
  }

  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.origin !== parentOrigin || event.data?.channel !== channel) return
    if (event.data.type === 'measure') {
      const { width } = event.data
      if (root.classList.contains('section-guide') && Number.isInteger(width) && width > 0) {
        document.body.style.maxWidth = `${width}px`
        root.classList.toggle('compact-guide', width < 560)
      }
      reportLayout()
    }
    if (event.data.type === 'use-parent-toc' && toc && !parentToc) {
      parentToc = true
      toc.hidden = true
      reportLayout()
    }
  })
  const resizeObserver = new ResizeObserver(reportLayout)
  resizeObserver.observe(root)
  resizeObserver.observe(document.body)
  reportLayout()

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = linkTarget(event.target.closest?.('a[href^="#"]'))
    if (!target) return
    event.preventDefault()
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1
    target.focus({ preventScroll: true })
    send('scroll', pageTop(target))
  })
})()
