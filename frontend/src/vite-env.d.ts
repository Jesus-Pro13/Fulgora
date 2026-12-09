/// <reference types="vite/client" />

interface ImportMetaEnv {
  //Backend base URL, e.g. http://localhost:3000/api/v1
  readonly VITE_API_URL?: string;
  //"false" shows the professor's videos as YouTube links instead of embedded players (for viewers that block iframes).
  readonly VITE_EMBED_VIDEOS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
