// index.ts (ai provider factory)
import { AIProvider } from "./AIProvider";
import { MockAIProvider } from "./MockAIProvider";
import { OpenAIProvider } from "./OpenAIProvider";

export function getAIProvider(): AIProvider {
  const providerType = process.env.AI_PROVIDER || "mock";

  if (providerType === "openai" && process.env.OPENAI_API_KEY) {
    return new OpenAIProvider(process.env.OPENAI_API_KEY, process.env.OPENAI_MODEL);
  }

  // Falls back to deterministic mock if no key is configured -
  // satisfies the "must work without OpenAI key access" guideline.
  return new MockAIProvider();
}
