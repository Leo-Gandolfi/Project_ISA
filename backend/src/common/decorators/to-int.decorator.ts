import { Transform } from 'class-transformer';

const isNullish = (v: unknown): v is null | undefined =>
    v === null || v === undefined;

const isBlankString = (v: unknown): v is string =>
    typeof v === 'string' && v.trim() === '';

const isIntegerNumber = (v: unknown): v is number =>
    typeof v === 'number' && Number.isInteger(v);

const isIntegerString = (s: string): boolean =>
    /^-?\d+$/.test(s);

function coerceToInt(value: unknown): unknown {
    if (isNullish(value) || isBlankString(value)) return undefined;

    if (isIntegerNumber(value)) return value;
    
    if (typeof value === 'number') return value;

    if (typeof value === 'string') {
        const s = value.trim();
        if (!s) return undefined;
        if (!isIntegerString(s)) return value;
        const n = Number.parseInt(s, 10);
        return Number.isSafeInteger(n) ? n : value;
    }

    return value;
}

export function ToInt(): PropertyDecorator {
    return Transform(({ value }) => coerceToInt(value), { toClassOnly: true });
}
