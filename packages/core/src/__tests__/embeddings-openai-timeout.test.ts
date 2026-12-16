import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const constructorOptions: Array<Record<string, unknown>> = [];

vi.mock("openai", () => {
  class FakeOpenAI {
    embeddings = {
      create: vi.fn(async (body: { input: string | string[] }) => {
        const inputs = Array.isArray(body.input) ? body.input : [body.input];
        return {
          data: inputs.map(() => ({ embedding: [0.1, 0.2, 0.3] })),
          usage: { total_tokens: inputs.length },
        };
      }),
    };

    constructor(options: Record<string, unknown>) {
      constructorOptions.push(options);
    }
  }
  return { default: FakeOpenAI };
});

// OpenAI SDK defaults are a 10 minute timeout with 2 retries, which can stall
// /v1/recall and MCP recall for ~30 minutes during an upstream outage instead
// of falling back to full-text search.
const MAX_EMBEDDING_TIMEOUT_MS = 30_000;
const MAX_EMBEDDING_RETRIES = 1;

describe("OpenAI embedding client request bounds", () => {
  beforeEach(() => {
    constructorOptions.length = 0;
    vi.resetModules();
  });

  afterEach(() => {
    vi.resetModules();
  });

  it("bounds single embedding requests with a short timeout and few retries", async () => {
    const { generateEmbedding } = await import("../embeddings.js");

    await generateEmbedding("hello", { provider: "openai", apiKey: "sk-test-key" });

    expect(constructorOptions).toHaveLength(1);
    const options = constructorOptions[0];
    expect(typeof options.timeout).toBe("number");
    expect(options.timeout as number).toBeGreaterThan(0);
    expect(options.timeout as number).toBeLessThanOrEqual(MAX_EMBEDDING_TIMEOUT_MS);
    expect(typeof options.maxRetries).toBe("number");
    expect(options.maxRetries as number).toBeLessThanOrEqual(MAX_EMBEDDING_RETRIES);
  });

  it("bounds batch embedding requests with the same limits", async () => {
    const { generateEmbeddings } = await import("../embeddings.js");

    const results = await generateEmbeddings(["a", "b"], {
      provider: "openai",
      apiKey: "sk-test-key",
    });

    expect(results).toHaveLength(2);
    expect(constructorOptions).toHaveLength(1);
    const options = constructorOptions[0];
    expect(options.timeout as number).toBeLessThanOrEqual(MAX_EMBEDDING_TIMEOUT_MS);
    expect(options.maxRetries as number).toBeLessThanOrEqual(MAX_EMBEDDING_RETRIES);
  });
});
