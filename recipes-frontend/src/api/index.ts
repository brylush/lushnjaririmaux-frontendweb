import axios from 'axios';

const baseUrl = import.meta.env.VITE_API_URL;

// url = de SWR-sleutel, bv. 'recipes'
export async function getAll<T>(url: string): Promise<T> {
  const { data } = await axios.get(`${baseUrl}/${url}`);
  return data.items;
}

export const deleteById = async (
  url: string,
  { arg: id }: { arg: number },
): Promise<void> => {
  await axios.delete(`${baseUrl}/${url}/${id}`);
};

export async function getById<T>(url: string): Promise<T> {
  const { data } = await axios.get(`${baseUrl}/${url}`);
  return data;
}

export const save = async <T>(
  url: string,
  { arg }: { arg: T },
): Promise<void> => {
  // 201 + het nieuwe recept: dat antwoord negeren we
  await axios.post(`${baseUrl}/${url}`, arg);
};
