import ContentListItem from '@/components/ContentListItem'
import TagItem from '@/components/TagItem'
import Reveal from '@/components/Reveal'
import Link from 'next/link'
import { getContentCategory, getContentCategoryHref } from '@/lib/content-categories'

export default function BlogPost ({ post, currentTag, query, heading = 'h2' }) {
  const category = getContentCategory(post.category)
  return (
    <Reveal>
      <ContentListItem item={post} heading={heading}>
        {post.category && (
          <Link
            href={getContentCategoryHref(post.category, { tag: currentTag, query })}
            className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400"
          >
            {category.label}
          </Link>
        )}
        {post.tags?.map(tag => <TagItem key={tag} tag={tag} category={post.category} query={query} />)}
      </ContentListItem>
    </Reveal>
  )
}
