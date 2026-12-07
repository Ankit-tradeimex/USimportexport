// Shown until the CMS has its own list (CMS -> Pages -> Home -> Hero -> Market ticker).
// PLACEHOLDER market values: enter the real ones in the CMS.
const BUILT_IN = [
  { name: 'S&P 500', value: '5,386.19', change: '+1.33%', direction: 'up' },
  { name: 'NASDAQ 100', value: '18,432.72', change: '+1.87%', direction: 'up' },
  { name: 'DOW JONES', value: '39,512.84', change: '+0.88%', direction: 'up' },
  { name: 'VIX', value: '12.84', change: '-3.21%', direction: 'down' },
  { name: 'GOLD', value: '2,389.64', change: '+0.65%', direction: 'up' },
  { name: 'OIL (WTI)', value: '81.47', change: '+1.26%', direction: 'up' },
];

// green rising line for Up, red falling line for Down
function TrendIcon({ up }) {
  return (
    <svg
      width="40"
      height="24"
      viewBox="0 0 40 24"
      fill="none"
      aria-hidden="true"
      // colors come from classes so they can change with the theme
      className={
        up ? 'stroke-green-600 dark:stroke-emerald-400' : 'stroke-red-500 dark:stroke-red-400'
      }
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {up ? (
        <>
          <polyline points="3,19 14,10 21,15 35,5" />
          <polyline points="26,5 35,5 35,14" />
        </>
      ) : (
        <>
          <polyline points="3,5 14,14 21,9 35,19" />
          <polyline points="26,19 35,19 35,10" />
        </>
      )}
    </svg>
  );
}

// items: the list from the CMS. Not given -> the built-in values. An empty list -> the bar is hidden.
export default function TickerBar({ items }) {
  const list = (Array.isArray(items) ? items : BUILT_IN).filter((it) => it && it.name && it.value);
  if (list.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 shadow-[0_8px_30px_rgba(20,20,60,0.06)] sm:grid-cols-3 lg:grid-cols-6 dark:border-white/10 dark:bg-white/10 dark:shadow-[0_10px_40px_rgba(0,0,0,0.4)]">
      {list.map((it, i) => {
        const up = it.direction !== 'down';
        return (
          <div
            key={`${it.name}-${i}`}
            className="flex items-center justify-between gap-3 bg-white px-4 py-3.5 transition-colors dark:bg-[#0a0d1c]/90 dark:hover:bg-[#0f1428]"
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-slate-500">
                {it.name}
              </p>
              <p className="mt-1 text-sm font-semibold text-neutral-900 dark:text-white">
                {it.value}{' '}
                {it.change ? (
                  <span
                    className={`text-xs font-medium ${
                      up ? 'text-green-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
                    }`}
                  >
                    {it.change}
                  </span>
                ) : null}
              </p>
            </div>
            <TrendIcon up={up} />
          </div>
        );
      })}
    </div>
  );
}
