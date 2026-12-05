import { FetchError, ResponseError } from "./generated/index.ts";

const MAX_CREATE_RETRIES = 3;

export function isSafeToRetryCreate(error: Error) {
  if (error instanceof FetchError) return true;
  return error instanceof ResponseError && error.response.status === 409;
}

export function retryCreate(failureCount: number, error: Error) {
  return failureCount < MAX_CREATE_RETRIES && isSafeToRetryCreate(error);
}
