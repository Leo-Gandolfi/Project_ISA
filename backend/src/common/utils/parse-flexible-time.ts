export class InvalidTimeFormatError extends Error {
    constructor(message = 'Formato de hora não suportado') {
        super(message);
        this.name = 'InvalidTimeFormatError';
    }
}

type ParseMode = 'local' | 'utc';

export interface FlexibleTimeOptions {
    mode?: ParseMode;
    allowSeconds?: boolean;
}

const DEFAULT_OPTIONS: Required<FlexibleTimeOptions> = {
    mode: 'local',
    allowSeconds: false,
};

function isValidDateInstance(date: Date): boolean {
    return date instanceof Date && !Number.isNaN(date.getTime());
}

function buildTimeFromParts(
    hours: number,
    minutes: number,
    seconds: number,
    mode: ParseMode
): Date {
    const date =
        mode === 'utc'
            ? new Date(Date.UTC(1970, 0, 1, hours, minutes, seconds, 0))
            : new Date(1970, 0, 1, hours, minutes, seconds, 0);

    if (!isValidDateInstance(date)) {
        throw new InvalidTimeFormatError('Hora inválida');
    }

    const builtHours = mode === 'utc' ? date.getUTCHours() : date.getHours();
    const builtMin = mode === 'utc' ? date.getUTCMinutes() : date.getMinutes();
    const builtSec = mode === 'utc' ? date.getUTCSeconds() : date.getSeconds();

    if (builtHours !== hours || builtMin !== minutes || builtSec !== seconds) {
        throw new InvalidTimeFormatError('Hora do relógio inválida');
    }

    return date;
}

function tryTimePattern(
    raw: string,
    regex: RegExp,
    hIndex: number,
    mIndex: number,
    sIndex: number | undefined,
    mode: ParseMode
): Date | undefined {
    const match = regex.exec(raw);
    if (!match) return undefined;

    const hours = Number(match[hIndex]);
    const minutes = Number(match[mIndex]);
    const seconds = typeof sIndex === 'number' ? Number(match[sIndex]) : 0;

    if (hours < 0 || hours > 23) {
        throw new InvalidTimeFormatError('Horas devem estar entre 00 e 23');
    }
    if (minutes < 0 || minutes > 59) {
        throw new InvalidTimeFormatError('Minutos devem estar entre 00 e 59');
    }
    if (seconds < 0 || seconds > 59) {
        throw new InvalidTimeFormatError('Segundos devem estar entre 00 e 59');
    }

    return buildTimeFromParts(hours, minutes, seconds, mode);
}

export function parseFlexibleTime(
    input: unknown,
    options?: FlexibleTimeOptions
): Date | undefined {
    const opts = { ...DEFAULT_OPTIONS, ...(options ?? {}) };

    if (input == null || input === '') return undefined;

    if (input instanceof Date) {
        if (!isValidDateInstance(input)) {
            throw new InvalidTimeFormatError('Instância Date inválida');
        }
        return input;
    }

    if (typeof input !== 'string') {
        throw new InvalidTimeFormatError('Valor deve ser uma string ou Date');
    }

    const normalized = input.trim();
    if (!normalized) return undefined;

    let parsed: Date | undefined =
        tryTimePattern(normalized, /^(\d{2}):(\d{2})$/, 1, 2, undefined, opts.mode);

    if (!parsed && opts.allowSeconds) {
        parsed = tryTimePattern(
            normalized,
            /^(\d{2}):(\d{2}):(\d{2})$/,
            1,
            2,
            3,
            opts.mode
        );
    }

    if (parsed) return parsed;

    throw new InvalidTimeFormatError(
        opts.allowSeconds
            ? 'Formato de hora não suportado. Use: HH:mm ou HH:mm:ss.'
            : 'Formato de hora não suportado. Use: HH:mm.'
    );
}
