import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningProgressOrderbyTopicComponent } from './learning-progress-orderby-topic.component';

describe('LearningProgressOrderbyTopicComponent', () => {
  let component: LearningProgressOrderbyTopicComponent;
  let fixture: ComponentFixture<LearningProgressOrderbyTopicComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LearningProgressOrderbyTopicComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LearningProgressOrderbyTopicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
