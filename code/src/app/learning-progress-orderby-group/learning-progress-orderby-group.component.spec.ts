import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningProgressOrderbyGroupComponent } from './learning-progress-orderby-group.component';

describe('LearningProgressOrderbyGroupComponent', () => {
  let component: LearningProgressOrderbyGroupComponent;
  let fixture: ComponentFixture<LearningProgressOrderbyGroupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LearningProgressOrderbyGroupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LearningProgressOrderbyGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
