import Link from 'next/link'

export default function ArticleTools ({ backHref, backLabel }) {
  return (
    <div className="article-after">
      <div className="article-tools">
        <Link href={backHref} className="site-button site-button-ghost site-button-compact">
          <span aria-hidden="true">←</span> {backLabel}
        </Link>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0 })}
          className="site-button site-button-ghost site-button-compact"
        >
          回到顶部 <span aria-hidden="true">↑</span>
        </button>
      </div>
    </div>
  )
}
