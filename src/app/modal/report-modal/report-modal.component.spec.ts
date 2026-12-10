import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { LocationService } from '../../services/location/location.service';
import { ReportModalComponent } from './report-modal.component';

describe('ReportModalComponent', () => {
  let component: ReportModalComponent;
  let fixture: ComponentFixture<ReportModalComponent>;

  beforeEach(async () => {
    const locationSpy = jasmine.createSpyObj<LocationService>('LocationService', [
      'getLocation',
    ]);
    locationSpy.getLocation.and.returnValue(of('La Paz, Bolivia'));

    await TestBed.configureTestingModule({
      imports: [ReportModalComponent],
      providers: [{ provide: LocationService, useValue: locationSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and emit close event when closeReportModal is called', () => {
    const closeSpy = spyOn(component.close, 'emit');

    component.closeReportModal();

    expect(component).toBeTruthy();
    expect(closeSpy).toHaveBeenCalled();
  });
});
