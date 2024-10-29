import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-main-modal',
  standalone: true,
  imports: [],
  templateUrl: './main-modal.component.html',
  styleUrls: ['./main-modal.component.css'],
})
export class MainModalComponent {
  @Input() device: any;
  @Output() close = new EventEmitter<void>();

  closeModal() {
    this.close.emit();
  }

  getAdjustedTime(deviceTime: string): string {
    if (!deviceTime) return '';

    const date = new Date(deviceTime);
    date.setHours(date.getHours());

    return date.toLocaleString('es-BO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }
}
