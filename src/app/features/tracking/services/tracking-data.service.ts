import { Injectable } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';

import { ConnectionService } from '../../../services/connection/connection.service';
import type { DeviceWithPosition, Position } from '../../../core/models/tracking.models';

@Injectable({
  providedIn: 'root',
})
export class TrackingDataService {
  constructor(private readonly connectionService: ConnectionService) {}

  loadDevicesWithPositions(): Observable<DeviceWithPosition[]> {
    return forkJoin({
      devices: this.connectionService.getDevices(),
      positions: this.connectionService.getPositions(),
    }).pipe(
      map(({ devices, positions }) => {
        const positionById = new Map<number, Position>(
          positions.map((pos) => [pos.id, pos])
        );

        return devices.map((device) => ({
          ...device,
          position: positionById.get(device.positionId) ?? null,
        }));
      })
    );
  }

  filterDevices(
    devices: readonly DeviceWithPosition[],
    searchQuery: string
  ): DeviceWithPosition[] {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return [...devices];
    }

    return devices.filter((device) =>
      device.name.toLowerCase().includes(normalizedQuery)
    );
  }
}
