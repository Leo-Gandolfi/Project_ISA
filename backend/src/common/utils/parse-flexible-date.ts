export class InvalidDateFormatError extends Error {
    constructor(message = 'Formato de data não suportado') {
        super(message);
        this.name = 'InvalidDateFormatError';
    }
}

type ParseMode = 'local' | 'utc';

export interface FlexibleDateOptions {
    mode: ParseMode;
}

const DEFAULT_OPTIONS: Required<FlexibleDateOptions> = {
    mode: 'local'
};

function isValidDateInstance(date: Date): boolean {
    return date instanceof Date && !Number.isNaN(date.getTime());
}

function buildDateFromParts(
    year: number,
    month: number,
    day: number,
    mode: ParseMode
): Date {
    const date =
        mode === 'utc'
            ? new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0))
            : new Date(year, month - 1, day, 0, 0, 0, 0);

    if (!isValidDateInstance(date)) {
        throw new InvalidDateFormatError('Data inválida');
    }

    const builtYear =
        mode === 'utc' ? date.getUTCFullYear() : date.getFullYear();
    const builtMonth =
        (mode === 'utc' ? date.getUTCMonth() : date.getMonth()) + 1;
    const builtDay = mode === 'utc' ? date.getUTCDate() : date.getDate();

    if (builtYear !== year || builtMonth !== month || builtDay !== day) {
        throw new InvalidDateFormatError('Data do calendário inválida');
    }

    return date;
}

function tryRegexPattern(
    raw: string,
    regex: RegExp,
    yearIndex: number,
    monthIndex: number,
    dayIndex: number,
    mode: ParseMode
): Date | undefined {
    const match = regex.exec(raw);
    if (!match) return undefined;
    const year = Number(match[yearIndex]);
    const month = Number(match[monthIndex]);
    const day = Number(match[dayIndex]);
    return buildDateFromParts(year, month, day, mode);
}

function tryMonthYearPattern(
    raw: string,
    regex: RegExp,
    yearIndex: number,
    monthIndex: number,
    mode: ParseMode
): Date | undefined {
    const match = regex.exec(raw);
    if (!match) return undefined;

    const year = Number(match[yearIndex]);
    const month = Number(match[monthIndex]);
    const day = 1;

    return buildDateFromParts(year, month, day, mode);
}

export function parseFlexibleDate(
    input: unknown,
    options?: FlexibleDateOptions
): Date | undefined {
    const opts = { ...DEFAULT_OPTIONS, ...(options ?? {}) };

    if (input == null || input === '') return undefined;

    if (input instanceof Date) {
        if (!isValidDateInstance(input)) {
            throw new InvalidDateFormatError('Instância Date inválida');
        }
        return input;
    }

    if (typeof input !== 'string') {
        throw new InvalidDateFormatError('Valor deve ser uma string ou Date');
    }

    const normalizedInput = input.trim();
    if (!normalizedInput) return undefined;

    let parsedDate =
        tryRegexPattern(
            normalizedInput,
            /^(\d{4})-(\d{2})-(\d{2})$/,
            1,
            2,
            3,
            opts.mode
        ) ||
        tryRegexPattern(
            normalizedInput,
            /^(\d{4})\/(\d{2})\/(\d{2})$/,
            1,
            2,
            3,
            opts.mode
        ) ||
        tryRegexPattern(
            normalizedInput,
            /^(\d{2})-(\d{2})-(\d{4})$/,
            3,
            2,
            1,
            opts.mode
        ) ||
        tryRegexPattern(
            normalizedInput,
            /^(\d{2})\/(\d{2})\/(\d{4})$/,
            3,
            2,
            1,
            opts.mode
        );

    if (!parsedDate) {
        parsedDate =
            tryMonthYearPattern(
                normalizedInput,
                /^(\d{2})\/(\d{4})$/,
                2,
                1,
                opts.mode
            ) ||
            tryMonthYearPattern(
                normalizedInput,
                /^(\d{2})-(\d{4})$/,
                2,
                1,
                opts.mode
            ) ||
            tryMonthYearPattern(
                normalizedInput,
                /^(\d{4})\/(\d{2})$/,
                1,
                2,
                opts.mode
            ) ||
            tryMonthYearPattern(
                normalizedInput,
                /^(\d{4})-(\d{2})$/,
                1,
                2,
                opts.mode
            );
    }

    if (parsedDate) return parsedDate;

    throw new InvalidDateFormatError(
        'Formato de data não suportado. Use: yyyy-MM-dd, yyyy/MM/dd, dd-MM-yyyy, dd/MM/yyyy, MM/yyyy, MM-yyyy, yyyy/MM ou yyyy-MM.'
    );
}
