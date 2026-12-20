import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";

import { describeValidationIssue, getApiErrorMessage } from "./errors";

function httpError(status: number, data: unknown = {}): AxiosError {
  const config = { headers: new AxiosHeaders() };
  const response = { status, statusText: "", data, headers: {}, config } as AxiosResponse;
  return new AxiosError(`Request failed with status code ${status}`, "ERR_BAD_REQUEST", config, {}, response);
}

describe("getApiErrorMessage", () => {
  it("never shows axios' own status text", () => {
    for (const status of [400, 401, 403, 404, 409, 413, 415, 418, 422, 429, 500, 503]) {
      expect(getApiErrorMessage(httpError(status))).not.toMatch(/status code/i);
    }
  });

  it("uses the server's plain-language detail", () => {
    expect(getApiErrorMessage(httpError(409, { detail: "Vehicle number already exists" }))).toBe(
      "Vehicle number already exists",
    );
  });

  it("hides developer text for expired sessions and server faults", () => {
    expect(getApiErrorMessage(httpError(401, { detail: "Could not validate credentials" }))).toBe(
      "Your session has expired. Please sign in again.",
    );
    expect(getApiErrorMessage(httpError(500, { detail: "Traceback …" }))).toBe(
      "The server ran into a problem. Please try again shortly.",
    );
  });

  it("falls back to the caller's message for unknown statuses and non-API errors", () => {
    expect(getApiErrorMessage(httpError(418), "Could not save.")).toBe("Could not save.");
    expect(getApiErrorMessage(new TypeError("x is undefined"), "Could not save.")).toBe("Could not save.");
  });

  it("explains network failures and timeouts", () => {
    expect(getApiErrorMessage(new AxiosError("Network Error", "ERR_NETWORK"))).toBe(
      "Unable to reach the server. Please check your connection.",
    );
    expect(getApiErrorMessage(new AxiosError("timeout of 30000ms exceeded", "ECONNABORTED"))).toBe(
      "The request timed out. Please try again.",
    );
  });

  it("rewrites validation errors as sentences", () => {
    const detail = [{ loc: ["body", "registration_number"], msg: "Field required", type: "missing" }];
    expect(getApiErrorMessage(httpError(422, { detail }))).toBe("Vehicle number is required");
  });
});

describe("describeValidationIssue", () => {
  it.each([
    [{ loc: ["body"], msg: "Value error, Choose or type a vehicle type" }, "Choose or type a vehicle type"],
    [{ loc: ["body", "full_name"], msg: "String should have at least 1 character" }, "Full name can't be empty"],
    [{ loc: ["body", "name"], msg: "String should have at most 120 characters" }, "Name must be 120 characters or fewer"],
    [{ loc: ["body", "amount"], msg: "Input should be greater than or equal to 0" }, "Amount can't be negative"],
    [{ loc: ["body", "due_date"], msg: "Input should be a valid date or datetime, invalid character" }, "Due date must be a valid date"],
    [{ loc: ["body", "email"], msg: "value is not a valid email address: An email address must have an @-sign." }, "Email must be a valid email address"],
    [{ loc: ["body", "trainings", 0, "course"], msg: "Field required" }, "Course is required"],
    [{ loc: ["body", "currency"], msg: "Input should be 'SGD', 'MYR' or 'USD'" }, "Choose a valid currency"],
    [{ loc: ["body", "hourly_rate"], msg: "Decimal input should have no more than 2 decimal places" }, "Hourly rate can have at most 2 decimal places"],
    [{ loc: ["body", "x"], msg: "Some unexpected pydantic wording" }, "X is not valid. Please check the details and try again."],
    [{ loc: ["body"], msg: "Some unexpected pydantic wording" }, "Please check the details and try again."],
  ])("%o -> %s", (issue, expected) => {
    expect(describeValidationIssue(issue)).toBe(expected);
  });
});
