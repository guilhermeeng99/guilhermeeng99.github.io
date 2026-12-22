interface ImportMetaEnv {
  /** Address of the assistant service for local work and tests (see site.assistant.endpoint). */
  readonly PUBLIC_ASSISTANT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
