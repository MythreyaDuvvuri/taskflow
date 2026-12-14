export default function PagePlaceholder({ title, description }) {
  return (
    <section aria-labelledby="page-title" className="tf-card space-y-2 p-6 sm:p-8">
      <h1 id="page-title" className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-slate-600">{description}</p>
    </section>
  );
}
