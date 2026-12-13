import { isAxiosError } from 'axios';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface ErrorProps {
  error?: unknown;
}

export default function Error({ error }: ErrorProps) {
  if (isAxiosError(error)) {
    const details = error.response?.data?.details;
    return (
      <Alert variant='destructive'>
        <AlertTitle>Oeps, er ging iets mis</AlertTitle>
        <AlertDescription>
          {error.response?.data?.message || error.message}
          {details && Object.keys(details).length > 0 && (
            <>: {JSON.stringify(details)}</>
          )}
        </AlertDescription>
      </Alert>
    );
  }

  if (error) {
    return (
      <Alert variant='destructive'>
        <AlertTitle>Er trad een onverwachte fout op</AlertTitle>
        <AlertDescription>
          {/* globalThis.Error: deze component heet zelf Error */}
          {error instanceof globalThis.Error
            ? error.message
            : JSON.stringify(error)}
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
