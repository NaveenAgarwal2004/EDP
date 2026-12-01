interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

interface ErrorResponse {
  success: false;
  message: string;
  data: null;
}

type ApiResponseType<T> = SuccessResponse<T> | ErrorResponse;

export function apiResponse<T>(success: true, message: string, data: T): SuccessResponse<T>;
export function apiResponse(success: false, message: string, data?: null): ErrorResponse;
export function apiResponse<T>(success: boolean, message: string, data?: T | null): ApiResponseType<T> {
  if (success) {
    return { success: true, message, data: data as T };
  }
  return { success: false, message, data: null };
}
