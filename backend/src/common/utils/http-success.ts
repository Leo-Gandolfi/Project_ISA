import { HttpStatus } from '@nestjs/common';

export enum SuccessCodes {
    OK = 'OK',
    CREATED = 'CREATED',
    UPDATED = 'UPDATED',
    DELETED = 'DELETED',
}

export type ApiSuccess<T = unknown> = {
    message: string;
    code?: SuccessCodes | string;
    status?: HttpStatus;
    data?: T;
};

export function success<T = unknown>(res: ApiSuccess<T>): ApiSuccess<T> {
    return res;
}

export function created<T = unknown>(
    message: string,
    data?: T,
    code: SuccessCodes | string = SuccessCodes.CREATED,
): ApiSuccess<T> {
    return { message, data, code, status: HttpStatus.CREATED };
}

export function updated<T = unknown>(
    message: string,
    data?: T,
    code: SuccessCodes | string = SuccessCodes.UPDATED,
): ApiSuccess<T> {
    return { message, data, code, status: HttpStatus.OK };
}

export function deleted<T = unknown>(
    message: string,
    data?: T,
    code: SuccessCodes | string = SuccessCodes.DELETED,
): ApiSuccess<T> {
    return { message, data, code, status: HttpStatus.OK };
}
