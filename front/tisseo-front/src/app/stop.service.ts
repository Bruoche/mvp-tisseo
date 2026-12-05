import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Stop { id: string; name: string; }
export interface Passage { line: string; time: string; }

@Injectable({ providedIn: 'root' })
export class StopService {
  private http = inject(HttpClient);
  getStops() { return this.http.get<Stop[]>(`/api/stops`); }
  getPassages(id: string) { return this.http.get<Passage[]>(`/api/stop/${id}`); }
}