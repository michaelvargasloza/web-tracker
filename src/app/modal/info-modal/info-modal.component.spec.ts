import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { LocationService } from '../../services/location/location.service';
import { InfoModalComponent } from './info-modal.component';

describe('InfoModalComponent', () => {
  let component: InfoModalComponent;
  let fixture: ComponentFixture<InfoModalComponent>;

  beforeEach(async () => {
    const locationSpy = jasmine.createSpyObj<LocationService>('LocationService', [
      'getLocation',
    ]);
    locationSpy.getLocation.and.returnValue(of('La Paz, Bolivia'));

    await TestBed.configureTestingModule({
      imports: [InfoModalComponent],
      providers: [{ provide: LocationService, useValue: locationSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and emit close event when closeInfoModal is called', () => {
    const closeSpy = spyOn(component.close, 'emit');

    component.closeInfoModal();

    expect(component).toBeTruthy();
    expect(closeSpy).toHaveBeenCalled();
  });
});
