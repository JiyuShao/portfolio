// /search was the public index URL before it moved into /blog.
export async function getServerSideProps ({ resolvedUrl }) {
  const queryStart = resolvedUrl.indexOf('?')
  const query = queryStart === -1 ? '' : resolvedUrl.slice(queryStart)
  return { redirect: { destination: `/blog${query}`, permanent: true } }
}

export default function LegacySearch () {
  return null
}
