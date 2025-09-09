import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportPlanEditComponent } from './report-plan-edit.component';

describe('ReportPlanEditComponent', () => {
  let component: ReportPlanEditComponent;
  let fixture: ComponentFixture<ReportPlanEditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportPlanEditComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportPlanEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
