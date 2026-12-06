import { InjectionToken } from '@angular/core';

/**
 * Base URL of the Go API, without a trailing slash.
 *
 * Only the server knows it: server.ts reads it from the environment and
 * provides it per render. The browser never needs it, since it talks to the
 * Express layer on its own origin under /api.
 */
export const BACKEND_URL = new InjectionToken<string>('BACKEND_URL');
