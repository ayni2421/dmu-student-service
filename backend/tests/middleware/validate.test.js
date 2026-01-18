import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("express-validator", async () => {
  const actual = await vi.importActual("express-validator");
  return {
    ...actual,
    validationResult: vi.fn(),
  };
});

import { validationResult } from "express-validator";
import { validate } from "../../middleware/validate.js";

const createRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe("validate middleware", () => {
  beforeEach(() => {
    vi.mocked(validationResult).mockReset();
  });

  it("calls next when there are no validation errors", () => {
    const next = vi.fn();
    const req = {};
    const res = createRes();

    vi.mocked(validationResult).mockReturnValue({
      isEmpty: () => true,
      array: () => [],
    });

    validate(req, res, next);

    expect(validationResult).toHaveBeenCalledWith(req);
    expect(res.status).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
  });

  it("responds with 400 and error payload when validation fails", () => {
    const next = vi.fn();
    const req = {};
    const res = createRes();

    vi.mocked(validationResult).mockReturnValue({
      isEmpty: () => false,
      array: () => [
        { msg: "Invalid email", param: "email", value: "bad", location: "body" },
      ],
    });

    validate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Validation failed",
      errors: [
        {
          message: "Invalid email",
          field: "email",
          location: "body",
          value: "bad",
        },
      ],
    });
    expect(next).not.toHaveBeenCalled();
  });
});

