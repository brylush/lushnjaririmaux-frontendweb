import axiosRoot from 'axios';
import { JWT_TOKEN_KEY } from '../contexts/auth';

const baseUrl = import.meta.env.VITE_API_URL;
if (!baseUrl) {
  throw new Error('VITE_API_URL environment variable is not set');
}

// eigen instantie: baseURL en timeout niet bij elke call herhalen
const axios = axiosRoot.create({
  baseURL: baseUrl,
  timeout: 10_000,
});

// stuurt de JWT mee met elk request
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem(JWT_TOKEN_KEY);
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// token verlopen of ongeldig: token weg en naar de loginpagina
axios.interceptors.response.use(null, (error) => {
  // enkel als er een token meeging: een foute login (ook 401) moet zijn foutmelding tonen
  if (
    error.response?.status === 401 &&
    error.config?.headers?.['Authorization']
  ) {
    localStorage.removeItem(JWT_TOKEN_KEY);
    window.location.href = '/login';
  }
  return Promise.reject(error);
});

// url = de SWR-sleutel, bv. 'recipes'
export async function getAll<T>(url: string): Promise<T> {
  const { data } = await axios.get(url);
  return data.items;
}

export const deleteById = async (
  url: string,
  { arg: id }: { arg: number },
): Promise<void> => {
  await axios.delete(`${url}/${id}`);
};

export async function getById<T>(url: string): Promise<T> {
  const { data } = await axios.get(url);
  return data;
}

export const post = async <T, U>(
  url: string,
  { arg }: { arg: T },
): Promise<U> => {
  const { data } = await axios.post(url, arg);
  return data;
};

// url = 'recipes/1': multipart, het veld heet 'image' zoals in de FileInterceptor van de API
export const uploadImage = async (
  url: string,
  { arg: file }: { arg: File },
): Promise<void> => {
  const formData = new FormData();
  formData.append('image', file);
  await axios.put(`${url}/image`, formData);
};

export const deleteImage = async (url: string): Promise<void> => {
  await axios.delete(`${url}/image`);
};

// met id: PUT /url/id (bijwerken), zonder id: POST /url (toevoegen)
// id zit niet in de body: de API verwacht het enkel in de URL
// geeft de bewaarde entiteit terug, bv. om na het toevoegen naar de details te gaan
export async function save<T = unknown>(
  url: string,
  { arg: { id, ...data } }: { arg: { id?: number } & Record<string, unknown> },
): Promise<T> {
  const { data: saved } = await axios({
    method: id ? 'PUT' : 'POST',
    url: `${url}/${id ?? ''}`,
    data,
  });
  return saved;
}
