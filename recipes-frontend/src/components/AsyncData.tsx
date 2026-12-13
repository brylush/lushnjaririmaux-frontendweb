import Loader from './Loader';
import Error from './Error';

interface AsyncDataProps {
  loading: boolean;
  error?: unknown;
  hasData?: boolean;
  children: React.ReactNode;
}

export default function AsyncData({
  loading,
  error,
  hasData,
  children,
}: AsyncDataProps) {
  // bij een refetch (na delete) de oude data blijven tonen i.p.v. de loader
  if (loading && !hasData) return <Loader />;
  if (error) return <Error error={error} />;
  return <>{children}</>;
}
