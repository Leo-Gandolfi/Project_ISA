import { HttpException, HttpStatus } from '@nestjs/common';

export class CustomHttpError extends HttpException {
  constructor(
    message: string,
    code: string,
    statusCode: number = HttpStatus.BAD_REQUEST,
    originalMessage?: string
  ) {
    super(
      {
        message,
        code,
        statusCode,
        originalMessage
      },
      statusCode
    );
  }
}