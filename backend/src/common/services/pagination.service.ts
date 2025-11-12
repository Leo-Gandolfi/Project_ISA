import { PaginationMeta, PaginatedResponse, PaginationParams } from '../interfaces/pagination.interface';

export class PaginationService {

  static calculateMeta(
    page: number,
    limit: number,
    total: number,
  ): PaginationMeta {
    const totalPages = Math.ceil(total / limit);
    
    return {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  static getPrismaParams(page: number, limit: number) {
    const skip = (page - 1) * limit;
    return {
      skip,
      take: limit,
    };
  }

  static createPaginatedResponse<T>(
    data: T[],
    meta: PaginationMeta,
  ): PaginatedResponse<T> {
    return new PaginatedResponse(data, meta);
  }

  static processParams(params: Partial<PaginationParams>): PaginationParams {
    return {
      page: Number(params.page) || 1,
      limit: Number(params.limit) || 10,
      order: params.order || 'desc',
    };
  }
}
