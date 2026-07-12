export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="flex flex-col">
      <h1 className="font-[family-name:var(--font-inter)] text-4xl font-bold tracking-tight text-[#10201E] md:text-[42px] lg:text-[46px]">
        {title}
      </h1>
      <p className="mt-2 max-w-[500px] font-[family-name:var(--font-inter)] text-[15px] md:text-[16px] leading-relaxed text-[#667572]">
        {description}
      </p>
    </header>
  );
}
