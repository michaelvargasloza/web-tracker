import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { LocationService } from '../../services/location/location.service';
import { MainModalComponent } from './main-modal.component';

describe('MainModalComponent', () => {
  let component: MainModalComponent;
  let fixture: ComponentFixture<MainModalComponent>;

  beforeEach(async () => {
    const locationSpy = jasmine.createSpyObj<LocationService>('LocationService', [
      'getLocation',
    ]);
    locationSpy.getLocation.and.returnValue(of('La Paz, Bolivia'));

    await TestBed.configureTestingModule({
      imports: [MainModalComponent],
      providers: [{ provide: LocationService, useValue: locationSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(MainModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and emit close event when closeModal is called', () => {
    const closeSpy = spyOn(component.close, 'emit');

    component.closeModal();

    expect(component).toBeTruthy();
    expect(closeSpy).toHaveBeenCalled();
  });
});
