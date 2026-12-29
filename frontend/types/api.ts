export type RoleName = 'ROLE_ADMIN' | 'ROLE_CUSTOMER' | 'ROLE_EMPLOYEE';

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PageParams {
  page?: number;
  size?: number;
}

export interface FieldViolation {
  field: string;
  message: string;
}

export interface ErrorBody {
  status: number;
  error: string;
  code: string;
  message: string;
  path: string;
  fieldErrors?: FieldViolation[];
}
