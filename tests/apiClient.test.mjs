import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import path from "node:path";
import { describe, it } from "node:test";
import { pathToFileURL } from "node:url";

const clientSrcDir = path.resolve(import.meta.dirname, "../src");

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const targetPath = path.join(clientSrcDir, `${specifier.slice(2)}.ts`);
      return nextResolve(pathToFileURL(targetPath).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { ApiClientError, apiRequest } = await import(
  "../src/services/apiClient.ts"
);

describe("apiClient network and HTTP error handling", () => {
  it("converts fetch network/CORS failures into an actionable ApiClientError", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      throw new TypeError("Failed to fetch");
    };

    try {
      await assert.rejects(
        () =>
          apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify({ role: "store_manager" }),
          }),
        (err) =>
          err instanceof ApiClientError &&
          err.status === 0 &&
          err.message.includes("Unable to reach the GreenBasket server")
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("preserves backend HTTP JSON error status, message, and details", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          success: false,
          statusCode: 409,
          message: "An account with this email already exists.",
          details: [{ path: "email", message: "Already registered" }],
        }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" },
        }
      );

    try {
      await assert.rejects(
        () => apiRequest("/auth/register", { method: "POST" }),
        (err) =>
          err instanceof ApiClientError &&
          err.status === 409 &&
          err.message === "An account with this email already exists." &&
          err.details?.[0]?.path === "email"
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("preserves status fallback for non-JSON error responses and returns parsed JSON on success", async () => {
    const originalFetch = globalThis.fetch;

    try {
      globalThis.fetch = async () =>
        new Response("<html>502 Bad Gateway</html>", { status: 502 });

      await assert.rejects(
        () => apiRequest("/health"),
        (err) =>
          err instanceof ApiClientError &&
          err.status === 502 &&
          err.message === "Request failed with status 502"
      );

      globalThis.fetch = async () =>
        new Response(
          JSON.stringify({ success: true, statusCode: 201, data: { ok: true } }),
          {
            status: 201,
            headers: { "Content-Type": "application/json" },
          }
        );

      const res = await apiRequest("/auth/register", { method: "POST" });
      assert.equal(res.success, true);
      assert.equal(res.data.ok, true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
