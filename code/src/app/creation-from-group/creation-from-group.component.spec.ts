import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreationFromGroupComponent } from './creation-from-group.component';

describe('CreationFromGroupComponent', () => {
  let component: CreationFromGroupComponent;
  let fixture: ComponentFixture<CreationFromGroupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreationFromGroupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreationFromGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
