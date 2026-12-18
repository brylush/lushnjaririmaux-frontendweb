import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import TagForm, { type TagFormValues } from '../../components/tags/TagForm';
import TagItem from '../../components/tags/TagItem';
import AsyncData from '../../components/AsyncData';
import Error from '../../components/Error';
import PageHeader from '../../components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { deleteById, getAll, save } from '../../api';
import type { Tag } from '../../types';

export default function TagList() {
  const { data, isLoading, error, mutate } = useSWR<Tag[]>('tags', getAll);
  const { trigger: saveTag, error: saveError } = useSWRMutation('tags', save);
  const { trigger: deleteTag, error: deleteError } = useSWRMutation(
    'tags',
    deleteById,
  );

  // id = bewerken, zonder id = toevoegen; true als het gelukt is
  const handleSave = async (values: TagFormValues, id?: number) => {
    try {
      await saveTag({ id, ...values });
      await mutate();
      toast.success(id ? 'Tag opgeslagen' : 'Tag toegevoegd');
      return true;
    } catch {
      // saveError toont de fout (bv. 409: naam bestaat al)
      return false;
    }
  };

  const handleDelete = async (id: number) => {
    await deleteTag(id, {
      throwOnError: false,
      onSuccess: async () => {
        await mutate();
        toast.success('Tag verwijderd');
      },
    });
  };

  return (
    <>
      <PageHeader
        title='Tags'
        description='Labels om je recepten te groeperen, bv. "vegetarisch" of "snel".'
      />

      <div className='grid gap-6 md:grid-cols-[2fr_3fr]'>
        <Card className='h-fit'>
          <CardHeader>
            <CardTitle>Nieuwe tag</CardTitle>
          </CardHeader>
          <CardContent>
            <TagForm
              submitLabel='Toevoegen'
              onSave={(values) => handleSave(values)}
            />
          </CardContent>
        </Card>

        <div className='space-y-4'>
          <Error error={saveError ?? deleteError} />
          <AsyncData
            loading={isLoading}
            error={error}
            hasData={data !== undefined}
          >
            {data?.length === 0 ? (
              <p
                data-testid='no_tags_message'
                className='rounded-xl border border-dashed py-12 text-center text-muted-foreground'
              >
                Nog geen tags.
              </p>
            ) : (
              <Card>
                <CardContent>
                  <ul className='divide-y'>
                    {data?.map((tag) => (
                      <TagItem
                        key={tag.id}
                        {...tag}
                        onSave={(id, values) => handleSave(values, id)}
                        onDelete={handleDelete}
                      />
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </AsyncData>
        </div>
      </div>
    </>
  );
}
