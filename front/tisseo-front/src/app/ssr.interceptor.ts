import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { BACKEND_URL } from './backend';

/**
 * fetch() in Node has no origin to resolve a relative URL against, so the
 * /api/... calls made during server-side rendering have to be absolute.
 * The browser keeps them relative and reaches the Express layer instead.
 */
export const ssrUrlInterceptor: HttpInterceptorFn = (req, next) => {
  const onServer = isPlatformServer(inject(PLATFORM_ID));
  const backend = inject(BACKEND_URL, { optional: true });

  if (onServer && backend && req.url.startsWith('/api/')) {
    return next(req.clone({ url: `${backend}${req.url.replace(/^\/api/, '')}` }));
  }
  return next(req);
};
