import axios, { AxiosError } from 'axios';

type ApiErrorData = {
  message: string;
  code: string;
};

function isAxiosErrorWithApiData(e: unknown): e is AxiosError<ApiErrorData> {
  return axios.isAxiosError(e);
}

export function extractAxiosErrorMessage(error: unknown): string {
  if (isAxiosErrorWithApiData(error)) {
    const raw = error.response?.data?.message;
    if (typeof raw === 'string' && raw.length > 0) return raw;

    if (typeof error.message === 'string' && error.message) return error.message;
  }

  if (error instanceof Error && error.message) return error.message;

  return 'Erro desconhecido';
}