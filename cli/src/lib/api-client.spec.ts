import { fixDeviceVerificationUris, normalizeApiBaseUrl } from "./api-client";

describe("normalizeApiBaseUrl", () => {
  it("appends /api/v1 to a bare origin", () => {
    expect(normalizeApiBaseUrl("https://vault.example.com")).toBe("https://vault.example.com/api/v1");
  });

  it("assumes https:// when no scheme is given", () => {
    expect(normalizeApiBaseUrl("vault.example.com")).toBe("https://vault.example.com/api/v1");
  });

  it("keeps http:// for local development", () => {
    expect(normalizeApiBaseUrl("http://localhost:3000")).toBe("http://localhost:3000/api/v1");
  });

  it("trims trailing slashes", () => {
    expect(normalizeApiBaseUrl("https://vault.example.com/")).toBe("https://vault.example.com/api/v1");
  });

  it("leaves an already-versioned URL alone", () => {
    expect(normalizeApiBaseUrl("https://vault.example.com/api/v1")).toBe(
      "https://vault.example.com/api/v1",
    );
    expect(normalizeApiBaseUrl("https://vault.example.com/api/v2/")).toBe(
      "https://vault.example.com/api/v2",
    );
  });

  it("strips path segments so pasted settings URLs still hit the API", () => {
    expect(normalizeApiBaseUrl("https://nvaults.vercel.app/settings/tokens")).toBe(
      "https://nvaults.vercel.app/api/v1",
    );
  });
});

describe("fixDeviceVerificationUris", () => {
  it("rewrites localhost device links to match the configured API host", () => {
    const fixed = fixDeviceVerificationUris(
      {
        verification_uri: "http://localhost:3000/device",
        verification_uri_complete: "http://localhost:3000/device?code=ABCD-1234",
        user_code: "ABCD-1234",
      },
      "https://nvaults.vercel.app/api/v1",
    );
    expect(fixed.verification_uri).toBe("https://nvaults.vercel.app/device");
    expect(fixed.verification_uri_complete).toBe(
      "https://nvaults.vercel.app/device?code=ABCD-1234",
    );
  });
});
