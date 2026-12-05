import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Stop, Passage, StopService } from './stop.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'tisseo-front';
  private service = inject(StopService)
  stops: Stop[] = [];
  passages: Passage[] = [];

  ngOnInit() {
    this.service.getStops().subscribe(s => this.stops = s)
  }
  onSelect(event: Event) {
    const id = (event.target as HTMLSelectElement).value;
    if (!id) { this.passages = []; return; }
    this.service.getPassages(id).subscribe(p => (this.passages = p));
  }
}
