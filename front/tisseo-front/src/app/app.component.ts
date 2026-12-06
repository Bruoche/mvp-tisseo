import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Stop, Passage, StopService, AllResponse, StopsResponse } from './stop.service';
import { ServerInfoComponent } from './server.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ServerInfoComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  template: `<server-name />`
})
export class AppComponent {
  title = 'tisseo-front';
  private service = inject(StopService)
  stops: AllResponse = {
    origin: "none",
    object: [],
  };
  passages: StopsResponse = {
    origin: "none",
    object: [],
  };

  ngOnInit() {
    this.service.getStops().subscribe(s => this.stops = s)
  }
  onSelect(event: Event) {
    const id = (event.target as HTMLSelectElement).value;
    if (!id) { this.passages.object = []; return; }
    this.service.getPassages(id).subscribe(p => (this.passages = p));
  }
}
