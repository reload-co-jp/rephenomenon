import { Collection } from "@/components/Collection"
import { getContent, getTag } from "@/lib/content"
import { createMetadata, paths } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getContent().tags.map(({ slug }) => ({ slug }))

export const generateMetadata = async ({ params }: Props) => {
  const { slug, name, description } = getTag((await params).slug)
  return createMetadata({
    title: `「${name}」に関する現象一覧`,
    description:
      description ?? `「${name}」に関する現象・効果・法則と読み物の一覧です。`,
    path: paths.tag(slug),
  })
}

const Page = async ({ params }: Props) => {
  const { slug, name, description } = getTag((await params).slug)
  return (
    <Collection
      kind="tags"
      slug={slug}
      title={`#${name}`}
      lead={description}
      path={paths.tag(slug)}
    />
  )
}

export default Page
