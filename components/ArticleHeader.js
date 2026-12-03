import FormattedDate from '@/components/FormattedDate'
import ArticleBackLink from '@/components/ArticleBackLink'
import TagItem from '@/components/TagItem'

export default function ArticleHeader ({ item, section, backHref, backLabel, minutes, children }) {
  const titleLength = Array.from(item.title).length
  const titleClassName = titleLength > 38
    ? 'article-title article-title-extra-long'
    : titleLength > 24
      ? 'article-title article-title-long'
      : 'article-title'

  return (
    <header className="article-hero">
      <div className="article-hero-inner">
        <ArticleBackLink fallbackHref={backHref} fallbackLabel={backLabel} className="article-back-link" />
        <p className="article-kicker">
          {section} <span aria-hidden="true">·</span> {new Date(item.date).getUTCFullYear()}
        </p>
        <h1 className={titleClassName}>{item.title}</h1>
        {item.summary && <p className="article-summary">{item.summary}</p>}
        <div className="article-meta" aria-label="发布信息">
          <span className="article-meta-item">
            <span className="article-meta-label">发布于</span>
            <FormattedDate date={item.date} />
          </span>
          {minutes && <>
            <span className="article-meta-dot" aria-hidden="true" />
            <span className="article-meta-item">约 {minutes} 分钟阅读</span>
          </>}
          {children}
        </div>
        {item.tags?.length > 0 && (
          <div className="article-hero-tags">
            {item.tags.map(tag => (
              <TagItem key={tag} tag={tag} category={item.category} />
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
