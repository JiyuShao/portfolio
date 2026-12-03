export default function Guides () {
  return null
}

export function getServerSideProps () {
  return { redirect: { destination: '/blog', permanent: true } }
}
