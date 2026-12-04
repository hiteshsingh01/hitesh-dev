/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional JSON endpoint for the contact form. See .env.example. */
  readonly VITE_CONTACT_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
