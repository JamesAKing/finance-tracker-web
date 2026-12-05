import { describe, expect, it } from "vitest";
import { FetchError, ResponseError } from "./generated/index.ts";
import { retryCreate } from "./retry-create.ts";

function responseError(status: number) {
  return new ResponseError(new Response(null, { status }));
}

describe("retryCreate", () => {
  it("retries when the request never got a response", () => {
    expect(retryCreate(0, new FetchError(new TypeError("Failed to fetch")))).toBe(true);
  });

  it("retries while the first request with the key is still running", () => {
    expect(retryCreate(0, responseError(409))).toBe(true);
  });

  it.each([400, 403, 422, 500])("doesn't retry a %i", (status) => {
    expect(retryCreate(0, responseError(status))).toBe(false);
  });

  it("stops after three retries", () => {
    expect(retryCreate(3, new FetchError(new TypeError("Failed to fetch")))).toBe(false);
  });
});
