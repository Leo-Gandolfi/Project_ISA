import { BadRequestException, HttpException, InternalServerErrorException } from "@nestjs/common";

export function handleError(error: any) {
  if (error instanceof HttpException) {
    return error;
  }

  const rawMessage = error?.message || '';
  const cleanMessage = rawMessage.split('\n').pop()?.trim();
  return cleanMessage
    ? new BadRequestException(cleanMessage)
    : new InternalServerErrorException('Erro inesperado.');
}