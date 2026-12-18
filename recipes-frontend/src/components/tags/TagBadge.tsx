export default function TagBadge({ name }: { name: string }) {
  return (
    <span className='inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary'>
      #{name}
    </span>
  );
}
