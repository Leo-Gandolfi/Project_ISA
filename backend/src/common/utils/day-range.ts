import { DayRange } from "../types/day-range.type";

export function getDayRange(
    date?: Date,
    mode: 'local' | 'utc' = 'local'
): DayRange | undefined {
    if (!date) return undefined;
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
        throw new TypeError('Parâmetro "date" inválido');
    }

    if (mode === 'utc') {
        const y = date.getUTCFullYear();
        const m = date.getUTCMonth();
        const d = date.getUTCDate();
        return {
            dayStart: new Date(Date.UTC(y, m, d, 0, 0, 0, 0)),
            dayEnd: new Date(Date.UTC(y, m, d + 1, 0, 0, 0, 0)),
        };
    }

    const y = date.getFullYear();
    const m = date.getMonth();
    const d = date.getDate();
    return {
        dayStart: new Date(y, m, d, 0, 0, 0, 0),
        dayEnd: new Date(y, m, d + 1, 0, 0, 0, 0),
    };
}