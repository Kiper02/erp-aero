export interface IPaginationMetaDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface IPaginatedResponseDto<T> {
  data: T[];
  meta: IPaginationMetaDto;
}

export interface IBaseSearchQuery {
  page?: number;
  limit?: number;
}
