export type ApiErrorResponse = {
  error: string;
  message: string;
  details?: { field: string; message: string }[];
};
