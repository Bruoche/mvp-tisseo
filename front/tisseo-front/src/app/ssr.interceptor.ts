import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformServer } from '@angular/common';

export const ssrUrlInterceptor: HttpInterceptorFn = (req, next) => {
  if (isPlatformServer(inject(PLATFORM_ID)) && req.url.startsWith('/api/')) {
    const port = process.env['TISSEO_FRONT_PORT'] || 4000;
    return next(req.clone({ url: `http://127.0.0.1:8080${req.url.replace(/^\/api/, '')}` }));
  }
  return next(req);
};