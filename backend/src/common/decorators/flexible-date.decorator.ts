import { Transform } from 'class-transformer';
import {
    parseFlexibleDate,
    FlexibleDateOptions,
} from '../utils/parse-flexible-date';

export const FlexibleDate = (options?: FlexibleDateOptions) =>
    Transform(({ value }) => {
        try {
            return parseFlexibleDate(value, options);
        } catch (error) {
            throw error;
        }
    }, { toClassOnly: true });
