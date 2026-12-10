/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_MOCKS?: 'off' | 'partial' | 'all'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
