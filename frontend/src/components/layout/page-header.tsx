export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="mb-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#0c1f24] md:text-4xl">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
        {description}
      </p>
    </header>
  );
}
