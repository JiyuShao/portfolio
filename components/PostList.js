import BlogPost from '@/components/BlogPost'

export default function PostList ({ posts, heading, currentTag, query }) {
  return (
    <div className="content-list">
      {posts.map(post => (
        <BlogPost key={post.id} post={post} heading={heading} currentTag={currentTag} query={query} />
      ))}
    </div>
  )
}
