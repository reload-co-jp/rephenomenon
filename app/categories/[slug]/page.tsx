import { Collection } from "@/components/Collection"
import { getCategory, getContent } from "@/lib/content"
import { createMetadata, paths } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getContent().categories.map(({ slug }) => ({ slug }))

export const generateMetadata = async ({ params }: Props) => {
  const { slug, name, description } = getCategory((await params).slug)
  return createMetadata({
    title: `${name}の現象・効果一覧`,
    description,
    path: paths.category(slug),
  })
}

const Page = async ({ params }: Props) => {
  const { slug, name, description } = getCategory((await params).slug)
  return (
    <Collection
      kind="categories"
      slug={slug}
      title={name}
      lead={description}
      path={paths.category(slug)}
    />
  )
}

export default Page
