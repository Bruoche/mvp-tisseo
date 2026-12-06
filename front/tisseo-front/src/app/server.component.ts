import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'server-name',
  standalone: true,
  template: `<div class="info">Server: {{ server() }}</div>`
})
export class ServerInfoComponent {
  server = toSignal(
    inject(HttpClient)
      .get<{ name: string }>('/server.name.json')
      .pipe(map(c => c.name)),
    { initialValue: 'unknown' }
  );
}