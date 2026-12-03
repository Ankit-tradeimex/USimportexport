import Home from '@/pages/Home';
import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/');
}
export default function HomePage() {
  return (
    <>
      <main>
        <Home />
      </main>
    </>
  );
}
