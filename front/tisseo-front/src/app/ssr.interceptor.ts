import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformServer } from '@angular/common';

export const ssrUrlInterceptor: HttpInterceptorFn = (req, next) => {
  if (isPlatformServer(inject(PLATFORM_ID)) && req.url.startsWith('/api/')) {
    const backend = process.env['TISSEO_FRONT_BACK_URL'] || 'http://127.0.0.1:8080'
    return next(req.clone({ url: backend + req.url.replace(/^\/api/, '') }));
  }
  return next(req);
};