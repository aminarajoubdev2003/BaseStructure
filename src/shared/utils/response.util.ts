export function successResponse<T>(data: { response: T }): T {
  return data.response;
}
