interface PageHeaderProps {
  title: string;
  description?: string;
  // bv. een knop "toevoegen" rechts van de titel
  children?: React.ReactNode;
}

export default function PageHeader({
  title,
  description,
  children,
}: PageHeaderProps) {
  return (
    <div className='mb-6 flex flex-wrap items-end justify-between gap-4'>
      <div>
        <h1 className='font-heading text-3xl font-bold tracking-tight'>
          {title}
        </h1>
        {description && (
          <p className='mt-1 text-muted-foreground'>{description}</p>
        )}
      </div>
      {children && <div className='flex flex-wrap gap-2'>{children}</div>}
    </div>
  );
}
