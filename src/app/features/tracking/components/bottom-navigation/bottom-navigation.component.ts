import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-bottom-navigation',
  imports: [],
  templateUrl: './bottom-navigation.component.html',
  styleUrl: './bottom-navigation.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNavigationComponent {
  @Input() isDevicesActive = true;
  @Input() isReportsActive = false;

  @Output() devicesToggled = new EventEmitter<void>();
  @Output() reportsToggled = new EventEmitter<void>();
  @Output() logoutRequested = new EventEmitter<void>();
}
