import axios from 'axios';
export const api = axios.create({ baseURL: '/api', withCredentials: true });
export function messageFrom(error: unknown): string {
  if (axios.isAxiosError(error))
    return error.response?.data?.error?.message ?? 'Request failed. Please try again.';
  return 'Something went wrong. Please try again.';
}
