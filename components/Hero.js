import Image from 'next/image'
import Link from 'next/link'
import { useConfig } from '@/lib/config'

export default function Hero () {
  const { path, readingLink, githubLink } = useConfig()
  const sections = [
    {
      title: '博客笔记',
      description: '记录技术实践、硬件折腾和可动手操作的图解。',
      href: `${path}/blog`,
      icon: '/images/blog.svg'
    },
    {
      title: '阅读记录',
      description: '收藏来自书、博客、播客与互联网的好内容。',
      href: readingLink,
      icon: '/images/reading.svg',
      external: true
    },
    {
      title: '开源项目',
      description: '看看正在构建、试验和持续维护的东西。',
      href: githubLink,
      icon: '/images/earth.svg',
      external: true
    }
  ]

  return (
    <section className="home-hero">
      <div className="home-hero-copy">
        <h1 className="max-w-3xl font-serif text-[2.75rem] font-normal leading-[1.08] tracking-[-0.035em] text-gray-950 dark:text-zinc-50 sm:text-6xl lg:text-7xl">
          把好奇心，做成<br className="hidden sm:block" />可以复用的东西。
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-gray-600 dark:text-zinc-400 sm:text-lg">
          我是 Jiyu，也叫 <span className="font-medium text-gray-950 dark:text-zinc-50">啊鸡同学切利哦</span>。这里收录我在软件、硬件与个人知识管理上的实践，也保存一路读到、想到，并真正动手做过的内容。
        </p>
        <p className="mt-4 flex items-center gap-3 text-sm text-gray-500 dark:text-zinc-500">
          <span className="h-px w-5 bg-primary-400" aria-hidden="true" />
          Real, Simple, Stupid.
        </p>
      </div>

      <nav className="home-paths" aria-label="快捷导航">
        <ul>
          {sections.map(({ title, description, href, icon, external }) => (
            <li key={title}>
              <Link
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                className="home-path"
              >
                <span className="home-path-icon" aria-hidden="true">
                  <Image src={icon} alt="" width={28} height={28} />
                </span>
                <span className="home-path-title">
                  {title}
                  {external && <span className="sr-only">（在新窗口打开）</span>}
                </span>
                <span className="home-path-description">{description}</span>
                <span className="home-path-arrow" aria-hidden="true">{external ? '↗' : '→'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}
