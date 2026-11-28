// common/interfaces/api-response.interface.ts

import { PaginationMeta } from '../utils/pagination.util.js';

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  meta?: PaginationMeta;
}
