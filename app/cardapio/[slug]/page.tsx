import { PublicMenu } from "@/components/menu/PublicMenu";

export default async function PublicMenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PublicMenu slug={slug} />;
}
