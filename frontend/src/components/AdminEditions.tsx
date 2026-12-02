import { EDITIONS } from '../lib/editions';

export function AdminEditions() {
  return (
    <section className="grid gap-3 sm:grid-cols-2">
      {EDITIONS.map((edition) => {
        const open = edition.status === 'Open';
        return (
          <article
            key={edition.name}
            className={[
              'rounded-2xl border p-5 shadow-sm',
              open ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white'
            ].join(' ')}
          >
            <p
              className={[
                'text-xs font-bold uppercase tracking-[0.16em]',
                open ? 'text-emerald-700' : 'text-slate-500'
              ].join(' ')}
            >
              {edition.status}
            </p>
            <h2 className="mt-1 text-lg font-bold text-brand-900">{edition.name}</h2>
            <p className="mt-1 text-sm font-semibold text-slate-800">{edition.date}</p>
            <p className="mt-2 text-sm text-slate-600">{edition.detail}</p>
          </article>
        );
      })}
    </section>
  );
}
