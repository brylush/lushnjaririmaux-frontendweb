export default function Loader() {
  return (
    <div className='flex justify-center py-8' data-testid='loader'>
      <div className='size-10 animate-spin rounded-full border-4 border-muted border-t-primary' />
    </div>
  );
}
