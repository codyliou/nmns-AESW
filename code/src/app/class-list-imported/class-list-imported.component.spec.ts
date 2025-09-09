import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassListImportedComponent } from './class-list-imported.component';

describe('ClassListImportedComponent', () => {
  let component: ClassListImportedComponent;
  let fixture: ComponentFixture<ClassListImportedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClassListImportedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClassListImportedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
