import { Transform } from 'class-transformer';
import { FlexibleTimeOptions, parseFlexibleTime } from '../utils/parse-flexible-time';

export const FlexibleTime = (options?: FlexibleTimeOptions) =>
  Transform(({ value }) => {
    try {
      return parseFlexibleTime(value, options);
    } catch (error) {
      throw error;
    }
  }, { toClassOnly: true });
