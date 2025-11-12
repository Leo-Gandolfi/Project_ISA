import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync, ValidationError, ValidatorOptions } from 'class-validator';

type ClassType<T = any> = new () => T;

interface ParseJsonArrayPipeOptions {
  treatEmptyStringAsMissing?: boolean;
  validatorOptions?: ValidatorOptions;
}

@Injectable()
export class ParseJsonArrayPipe<T = any> implements PipeTransform {
  private readonly treatEmptyStringAsMissing: boolean;
  private readonly validatorOptions: ValidatorOptions;

  constructor(
    private readonly property: string,
    private readonly classType?: ClassType<T>,
    options?: ParseJsonArrayPipeOptions,
  ) {
    this.treatEmptyStringAsMissing = options?.treatEmptyStringAsMissing ?? true;
    this.validatorOptions = {
      whitelist: true,
      forbidNonWhitelisted: false,
      ...options?.validatorOptions,
    };
  }

  transform(value: any, _metadata: ArgumentMetadata) {
    if (!this.isPlainObject(value)) return value;

    const raw = this.getRaw(value);

    if (this.isMissing(raw)) {
      if (raw === '' && this.treatEmptyStringAsMissing) this.deleteProp(value);
      return value;
    }

    const arr = this.coerceToArray(raw);

    const final = this.classType ? this.validateAndTransform(arr) : arr;

    this.assign(value, final);
    return value;
  }

  private isPlainObject(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
  }

  private getRaw(value: Record<string, unknown>) {
    return (value as any)[this.property];
  }

  private isMissing(raw: unknown): boolean {
    return raw === undefined || raw === null || raw === '';
  }

  private deleteProp(target: Record<string, unknown>) {
    delete (target as any)[this.property];
  }

  private assign(target: Record<string, unknown>, arr: unknown[]) {
    (target as any)[this.property] = arr;
  }

  private coerceToArray(raw: unknown): any[] {
    if (Array.isArray(raw)) return raw;

    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
          throw this.badArrayError('o JSON não representa um array');
        }
        return parsed;
      } catch {
        throw this.badArrayError('JSON inválido (esperado um array)');
      }
    }

    throw this.badArrayError(`tipo '${typeof raw}' não suportado`);
  }

  private validateAndTransform(arr: any[]): T[] {
    const instances = plainToInstance(this.classType!, arr);

    const errors: ValidationError[] = instances.flatMap((item, idx) => {
      const itemErrors = validateSync(item as object, this.validatorOptions);
      itemErrors.forEach(e => (e.property = `[${idx}]${e.property ? '.' + e.property : ''}`));
      return itemErrors;
    });

    if (errors.length > 0) {
      const summarized = this.summarizeValidationErrors(errors);
      throw new BadRequestException(
        `Validação falhou para '${this.property}': ${summarized}`,
      );
    }

    return instances;
  }

  private summarizeValidationErrors(errors: ValidationError[]): string {
    const parts: string[] = [];
    for (const e of errors.slice(0, 3)) {
      const constraints = e.constraints ? Object.values(e.constraints).slice(0, 2).join(', ') : 'inválido';
      parts.push(`${e.property} (${constraints})`);
    }
    const more = errors.length > 3 ? ` +${errors.length - 3} erro(s)` : '';
    return parts.join(' | ') + more;
  }

  private badArrayError(detail: string) {
    return new BadRequestException(
      `Campo '${this.property}' deve ser um array JSON válido (${detail}).`,
    );
  }
}
