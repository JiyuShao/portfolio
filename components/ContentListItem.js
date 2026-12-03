import Link from 'next/link'
import FormattedDate from '@/components/FormattedDate'

export default function ContentListItem ({ item, heading: Heading, children }) {
  return (
    <article className="content-list-item">
      <Heading className="content-list-title">
        <Link href={item.slug}>
          {item.title}
          <span aria-hidden="true" className="content-list-arrow">→</span>
        </Link>
      </Heading>
      <time dateTime={new Date(item.date).toISOString().slice(0, 10)}>
        <FormattedDate date={item.date} />
      </time>
      {item.summary && <p>{item.summary}</p>}
      {children && <div className="content-list-meta">{children}</div>}
    </article>
  )
}
