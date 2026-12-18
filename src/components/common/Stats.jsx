import { getShared } from '@/lib/cms/shared';
import StatsView from './StatsView';

// The numbers strip. Use <Stats /> on any page: the numbers come from CMS -> Shared Content -> Numbers strip.
// (A client component that needs the strip imports StatsView and gets the numbers from its server parent.)
export default async function Stats({ locale = 'en' }) {
  const content = await getShared('numbers', {}, locale);
  const items = Array.isArray(content?.stats)
    ? content.stats
        .filter((s) => s && s.label)
        .map((s) => ({ end: Number(s.value) || 0, suffix: s.suffix ?? '', label: s.label }))
    : undefined; // undefined = the built-in numbers
  return <StatsView items={items} />;
}
