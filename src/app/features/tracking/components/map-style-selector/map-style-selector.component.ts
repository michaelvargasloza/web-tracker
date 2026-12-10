import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import {
  MAP_STYLE_OPTIONS,
  type MapStyleOption,
} from '../../../../core/models/tracking.models';

@Component({
  selector: 'app-map-style-selector',
  imports: [],
  templateUrl: './map-style-selector.component.html',
  styleUrl: './map-style-selector.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapStyleSelectorComponent {
  @Input() selectedStyle = MAP_STYLE_OPTIONS[0].value;
  @Output() styleSelected = new EventEmitter<string>();

  readonly styleOptions: readonly MapStyleOption[] = MAP_STYLE_OPTIONS;

  onStyleChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.styleSelected.emit(selectElement.value);
  }
}
