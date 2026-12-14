export default function PagePlaceholder({ title, description }) {
  return (
    <section aria-labelledby="page-title" className="space-y-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 id="page-title" className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-slate-600">{description}</p>
    </section>
  );
}
