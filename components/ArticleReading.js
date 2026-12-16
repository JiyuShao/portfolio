import Toc from '@/components/Toc'

export default function ArticleReading({ toc, activeId, onNavigate, reserveToc = false, children }) {
  const showToc = toc.length >= 2
  // Embedded guides report headings asynchronously. Reserve their column from SSR.
  const hasTocSlot = showToc || reserveToc
  return (
    <div className="article-reading">
      {hasTocSlot && (
        <div className="article-mobile-toc" style={showToc ? undefined : { visibility: 'hidden' }}>
          <Toc toc={toc} variant="mobile" onNavigate={onNavigate} />
        </div>
      )}
      {children}
      {hasTocSlot && (
        <aside className="toc-sidebar" hidden={!showToc} aria-hidden={!showToc}>
          {showToc && <Toc toc={toc} activeId={activeId} onNavigate={onNavigate} />}
        </aside>
      )}
    </div>
  )
}
