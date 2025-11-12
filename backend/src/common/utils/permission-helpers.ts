import { HttpStatus } from "@nestjs/common";
import { ErrorCodes } from "src/auth/dtos/error-codes.enum";
import { CustomHttpError } from "./custom-http-error";

type ForbidWhenOptions = {
  message: string;
  when: boolean | (() => boolean);
  code?: ErrorCodes;
  status?: HttpStatus;
};

export function forbidWhen({
  message,
  when,
  code = ErrorCodes.FORBIDDEN,
  status = HttpStatus.FORBIDDEN,
}: ForbidWhenOptions): void {
  const shouldBlock = typeof when === 'function' ? when() : when;
  if (shouldBlock) {
    throw new CustomHttpError(message, code, status);
  }
}