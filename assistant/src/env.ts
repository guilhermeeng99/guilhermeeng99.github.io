/** Bindings and settings from wrangler.jsonc. Only the parts used here, so tests can fake them. */
export interface Env {
  readonly AI: {
    run(model: string, input: object, options?: { signal?: AbortSignal }): Promise<unknown>;
  };
  readonly RATE_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
  readonly MODEL: string;
  readonly KNOWLEDGE_URL: string;
  /** Comma-separated. */
  readonly ALLOWED_ORIGINS: string;
}
