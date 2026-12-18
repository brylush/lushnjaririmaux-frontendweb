import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// dom component: toont de bereiding als genummerde stappen
export default function RecipeSteps({ steps }: { steps: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bereiding</CardTitle>
      </CardHeader>
      <CardContent>
        {steps.length === 0 ? (
          <p className='text-muted-foreground'>Nog geen bereiding.</p>
        ) : (
          <ol className='space-y-4' data-testid='recipe-steps'>
            {steps.map((step, index) => (
              // index als key: de stappen hebben geen eigen id en veranderen hier niet
              <li key={index} className='flex gap-3'>
                <span className='flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary'>
                  {index + 1}
                </span>
                {/* whitespace-pre-line: enters binnen een stap blijven zichtbaar */}
                <p className='pt-0.5 whitespace-pre-line'>{step}</p>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
