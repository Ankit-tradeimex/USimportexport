import { getNavigation } from '@/lib/cms/navigation';

export const metadata = { title: 'Navigation test', robots: { index: false } };

export default async function NavTest() {
  const nav = await getNavigation('en');

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <h1 className="text-2xl font-bold">Navigation read from the CMS database</h1>
      {Object.keys(nav).length === 0 && <p>No links found. Save a menu in the CMS first.</p>}
      {Object.entries(nav).map(([place, items]) => (
        <section key={place}>
          <h2 className="mb-2 font-semibold uppercase text-slate-500">{place}</h2>
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.label + item.url}>
                <a
                  href={item.url}
                  target={item.newTab ? '_blank' : undefined}
                  className="text-blue-700 underline"
                >
                  {item.label}
                </a>
                {item.children.length > 0 && (
                  <ul className="ml-6 list-disc">
                    {item.children.map((c) => (
                      <li key={c.label + c.url}>
                        <a href={c.url} className="text-blue-700 underline">
                          {c.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
