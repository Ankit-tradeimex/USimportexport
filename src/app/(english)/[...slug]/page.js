import ComingSoonPage, { comingSoonMetadata } from '@/views/ComingSoonRoute';

/*
  Catch-all for pages that are not built yet. Real pages always win over this route.
  Only the paths listed in data/comingSoon.js show "Coming Soon"; everything else is a normal 404.
*/
export async function generateMetadata({ params }) {
  const { slug } = await params;
  return comingSoonMetadata(slug);
}

export default function Page({ params }) {
  return <ComingSoonPage params={params} />;
}
