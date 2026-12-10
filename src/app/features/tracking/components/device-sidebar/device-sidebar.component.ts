import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import type { DeviceWithPosition } from '../../../../core/models/tracking.models';
import { getBatteryStatusClass } from '../../../../shared/utils/geo-format.util';

@Component({
  selector: 'app-device-sidebar',
  imports: [CommonModule, FormsModule],
  templateUrl: './device-sidebar.component.html',
  styleUrl: './device-sidebar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceSidebarComponent {
  @Input() isOpen = true;
  @Input() devices: readonly DeviceWithPosition[] = [];
  @Input() searchQuery = '';
  @Input() selectedDeviceId: number | null = null;

  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() deviceSelected = new EventEmitter<DeviceWithPosition>();
  @Output() infoRequested = new EventEmitter<DeviceWithPosition>();

  onSearchChange(value: string): void {
    this.searchQueryChange.emit(value);
  }

  onSelectDevice(device: DeviceWithPosition): void {
    this.deviceSelected.emit(device);
  }

  onInfoClick(event: Event, device: DeviceWithPosition): void {
    event.stopPropagation();
    this.infoRequested.emit(device);
  }

  getBatteryClass(batteryLevel: number | undefined): string {
    return getBatteryStatusClass(batteryLevel);
  }
}
