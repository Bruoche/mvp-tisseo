import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Stop { id: string; name: string; }
export interface Passage { line: string; time: string; }

export interface AllResponse { origin: string, object: Stop[] }
export interface StopsResponse { origin: string, object: Passage[] }

@Injectable({ providedIn: 'root' })
export class StopService {
  private http = inject(HttpClient);
  getStops() { return this.http.get<AllResponse>(`/api/stops`); }
  getPassages(id: string) { return this.http.get<StopsResponse>(`/api/stop/${id}`); }
}