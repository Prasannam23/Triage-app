import { defaultCache } from "@serwist/next/worker";
import {
  ExpirationPlugin,
  Serwist,
  NetworkFirst,
  type PrecacheEntry,
  type SerwistGlobalConfig,
} from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;

/**
 * GET requests to the API (a different origin from the app) try the network first and fall back to the cache when offline.
 * POST, PATCH and DELETE never match: Serwist routes only handle GET unless told otherwise.
 */
const apiCache = {
  matcher: ({ request, url }: { request: Request; url: URL }) =>
    request.method === "GET" &&
    url.origin !== self.location.origin &&
    /^\/(tickets|stats)(\/|$)/.test(url.pathname),
  handler: new NetworkFirst({
    cacheName: "triage-api",
    plugins: [new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 7 * 24 * 60 * 60 })],
  }),
};

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [apiCache, ...defaultCache],
  fallbacks: {
    entries: [
      {
        url: "/~offline",
        matcher: ({ request }) => request.destination === "document",
      },
    ],
  },
});

serwist.addEventListeners();
