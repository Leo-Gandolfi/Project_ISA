import { Injectable, PipeTransform } from '@nestjs/common';

type Options = {
    trim?: boolean;
    treatEmptyStringAsMissing?: boolean;
    deep?: boolean;
};

@Injectable()
export class EmptyToUndefinedPipe implements PipeTransform {
    private readonly trim: boolean;
    private readonly treatEmpty: boolean;
    private readonly deep: boolean;

    constructor(opts: Options = {}) {
        this.trim = opts.trim ?? true;
        this.treatEmpty = opts.treatEmptyStringAsMissing ?? true;
        this.deep = opts.deep ?? true;
    }

    transform(value: any) {
        if (!this.isPlainObject(value)) return value;
        return this.sanitizeObject(value);
    }

    private isPlainObject(v: unknown): v is Record<string, unknown> {
        return typeof v === 'object' && v !== null && !Array.isArray(v);
    }

    private isDate(v: unknown): v is Date {
        return v instanceof Date;
    }

    private sanitizeObject<T extends Record<string, any>>(obj: T): T {
        const o = obj as Record<string, any>;

        for (const key of Object.keys(o)) {
            const v = o[key];

            if (v === null || this.isDate(v) || typeof v === 'number' || typeof v === 'boolean') continue;

            if (typeof v === 'string') {
                const cleaned = this.cleanString(v);
                if (cleaned === undefined) delete o[key];
                else o[key] = cleaned;
                continue;
            }

            if (!this.deep) continue;

            if (Array.isArray(v)) {
                o[key] = this.sanitizeArray(v);
                continue;
            }

            if (this.isPlainObject(v)) {
                o[key] = this.sanitizeObject(v as Record<string, any>);
                continue;
            }
        }

        return o as T;
    }

    private sanitizeArray(arr: any[]): any[] {
        return arr
            .map((item) => {
                if (typeof item === 'string') {
                    const cleaned = this.cleanString(item);
                    return cleaned === undefined ? undefined : cleaned;
                }
                if (!this.deep) return item;
                if (Array.isArray(item)) return this.sanitizeArray(item);
                if (this.isPlainObject(item)) return this.sanitizeObject(item as any);
                return item;
            })
            .filter((x) => x !== undefined);
    }

    private cleanString(s: string): string | undefined {
        const val = this.trim ? s.trim() : s;
        if (val === '') return this.treatEmpty ? undefined : '';
        return val;
    }
}
