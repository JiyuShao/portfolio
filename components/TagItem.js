import Link from 'next/link'
import classNames from 'classnames'
import { getContentCategoryHref } from '@/lib/content-categories'

const TagItem = ({ tag, category = 'all', query, count, selected = false }) => {
  const interactive = tag === '可交互'
  const showCount = count != null

  return (
    <Link
      href={getContentCategoryHref(category, { tag: selected ? undefined : tag, query })}
      aria-current={selected ? 'page' : undefined}
      className={classNames(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-medium transition',
        showCount ? 'py-1.5' : 'py-1',
        interactive && 'interactive-tag',
        selected
          ? interactive ? 'interactive-tag-selected' : 'border-primary-500 bg-primary-500 text-white'
          : 'border-gray-200 bg-white/60 text-gray-500 hover:border-primary-300 hover:text-primary-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:border-primary-800 dark:hover:text-primary-400'
      )}
    >
      {interactive && <span aria-hidden="true" className="interactive-tag-mark">↗</span>}
      <span>{showCount ? `# ${tag}` : tag}</span>
      {showCount && (
        <span className={selected
          ? interactive ? 'interactive-tag-count' : 'text-white/65'
          : 'text-gray-400 dark:text-zinc-600'}
        >
          {count}
        </span>
      )}
    </Link>
  )
}

export default TagItem
