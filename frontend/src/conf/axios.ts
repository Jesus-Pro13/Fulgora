import axios from 'axios';

//Backend base URL from VITE_API_URL (e.g. http://localhost:3000/api/v1). Without it, progress stays in localStorage only.
export const apiUrl: string | undefined = import.meta.env.VITE_API_URL || undefined;

export const client = axios.create({
  baseURL: apiUrl,
  timeout: 2500,
  headers: {
    Accept: 'application/json',
  },
});
