import Container from '@/components/Container'
import ArticleHeader from '@/components/ArticleHeader'
import ArticleTools from '@/components/ArticleTools'
import ReadingProgress from '@/components/ReadingProgress'
import Toc from '@/components/Toc'
import { useEffect, useRef, useState } from 'react'
import { getContentCategory } from '@/lib/content-categories'
import { getOgImagePath, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from '@/lib/og-card.mjs'

const EMBED_CHANNEL = 'portfolio:html/v1'
const MAX_HTML_HEIGHT = 100_000
const validOffset = value => Number.isSafeInteger(value) && value >= 0 && value <= MAX_HTML_HEIGHT

function validSections (sections) {
  if (!Array.isArray(sections) || sections.length < 2 || sections.length > 60) return false
  const ids = new Set()
  for (const section of sections) {
    if (!section || typeof section.id !== 'string' || !section.id || section.id.length > 160 ||
        typeof section.text !== 'string' || !section.text.trim() || section.text.length > 160 ||
        !validOffset(section.top) || ids.has(section.id)) return false
    ids.add(section.id)
  }
  return true
}

function HtmlContent ({ src, title }) {
  const frameRef = useRef(null)
  const [height, setHeight] = useState(0)
  const [delayed, setDelayed] = useState(false)
  const [sections, setSections] = useState([])
  const [activeId, setActiveId] = useState(null)
  const restoredHash = useRef(false)

  useEffect(() => {
    if (height) return
    const timer = setTimeout(() => setDelayed(true), 8000)
    return () => clearTimeout(timer)
  }, [height])

  function send (type) {
    frameRef.current?.contentWindow?.postMessage({ channel: EMBED_CHANNEL, type, width: frameRef.current.clientWidth }, '*')
  }

  function scrollToOffset (offset) {
    const frame = frameRef.current
    if (!frame || offset >= frame.offsetHeight) return
    const nav = document.getElementById('sticky-nav')
    const top = window.scrollY + frame.getBoundingClientRect().top + offset - (nav?.offsetHeight ?? 0) - 12
    window.scrollTo({ top, behavior: 'instant' })
  }

  useEffect(() => {
    const frame = frameRef.current
    function onMessage (event) {
      // The sandbox assigns the document an opaque origin. Only the current frame may report geometry.
      if (event.source !== frame.contentWindow || event.origin !== 'null') return
      const { channel, type, value } = event.data ?? {}
      if (channel !== EMBED_CHANNEL) return
      if (type === 'height' && validOffset(value) && value > 0) setHeight(value)
      if (type === 'scroll' && validOffset(value)) scrollToOffset(value)
      if (type === 'sections' && validSections(value?.items)) {
        if (value.parentToc === true) setSections(value.items)
        else send('use-parent-toc')
      }
    }
    window.addEventListener('message', onMessage)
    const observer = new ResizeObserver(() => send('measure'))
    observer.observe(frame)
    return () => {
      observer.disconnect()
      window.removeEventListener('message', onMessage)
    }
  }, [])

  useEffect(() => {
    if (!sections.length) return
    function syncActive () {
      const top = frameRef.current.getBoundingClientRect().top
      const visibleFrom = (document.getElementById('sticky-nav')?.offsetHeight ?? 0) + 20 - top
      setActiveId(sections.findLast(section => section.top <= visibleFrom)?.id ?? null)
    }
    function followHash () {
      let id
      try {
        id = decodeURIComponent(window.location.hash.slice(1))
      } catch {
        return
      }
      const section = sections.find(item => item.id === id)
      if (section) scrollToOffset(section.top)
    }
    if (height && !restoredHash.current) {
      restoredHash.current = true
      followHash()
    }
    syncActive()
    window.addEventListener('scroll', syncActive, { passive: true })
    window.addEventListener('resize', syncActive)
    window.addEventListener('hashchange', followHash)
    return () => {
      window.removeEventListener('scroll', syncActive)
      window.removeEventListener('resize', syncActive)
      window.removeEventListener('hashchange', followHash)
    }
  }, [sections, height])

  const navigate = id => {
    const section = sections.find(item => item.id === id)
    if (!section) return
    window.history.replaceState(window.history.state, '', `#${encodeURIComponent(id)}`)
    scrollToOffset(section.top)
  }
  const toc = sections.map(section => ({ ...section, depth: 1 }))

  return (
    <div className="html-reading">
      {toc.length > 0 && (
        <div className="article-mobile-toc">
          <Toc toc={toc} variant="mobile" onNavigate={navigate} />
        </div>
      )}
      <div className="article-body-wrap">
        <div className="article-body-inner">
          <div className="html-content">
            {!height && (
              <div className="html-loading" role="status" aria-live="polite">
                <span className="html-loading-spinner" aria-hidden="true" />
                <span>正在加载交互文章…</span>
              </div>
            )}
            <iframe
              ref={frameRef}
              src={`${src}?embed=1`}
              title={title}
              referrerPolicy="no-referrer"
              sandbox="allow-scripts"
              height={height || 1}
              className={height ? 'html-frame' : 'html-frame html-frame-pending'}
              onLoad={() => send('measure')}
            />
            {!height && delayed && (
              <p className="html-loading-fallback"><a className="text-link" href={src}>加载较慢，打开原版</a></p>
            )}
          </div>
        </div>
      </div>
      {toc.length > 0 && (
        <aside className="toc-sidebar">
          <Toc toc={toc} activeId={activeId} onNavigate={navigate} />
        </aside>
      )}
    </div>
  )
}

export default function HtmlArticle ({ post }) {
  const src = post.entrypoint ? `/${post.entrypoint.artifactPath}` : null
  return (
    <Container
      layout="blog"
      title={post.title}
      description={post.summary}
      slug={post.slug}
      type="article"
      date={new Date(post.date).toISOString()}
      category={post.category}
      tags={post.tags}
      image={getOgImagePath(post.slug)}
      imageWidth={OG_IMAGE_WIDTH}
      imageHeight={OG_IMAGE_HEIGHT}
      imageType="image/png"
    >
      <ReadingProgress />
      <article className="article-page html-article">
        <ArticleHeader item={post} section={getContentCategory(post.category).label} backHref="/blog" backLabel="返回博客">
          {src && <a href={src} target="_blank" rel="noreferrer" className="article-back-link">打开原版 <span aria-hidden="true">↗</span></a>}
        </ArticleHeader>
        {src && <HtmlContent key={src} src={src} title={post.title} />}
      </article>
      <ArticleTools backHref="/blog" backLabel="返回博客" />
    </Container>
  )
}
