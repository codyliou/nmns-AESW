import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportClassListComponent } from './import-class-list.component';

describe('ImportClassListComponent', () => {
  let component: ImportClassListComponent;
  let fixture: ComponentFixture<ImportClassListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ImportClassListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ImportClassListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
