import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupTopicListComponent } from './group-topic-list.component';

describe('GroupTopicListComponent', () => {
  let component: GroupTopicListComponent;
  let fixture: ComponentFixture<GroupTopicListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GroupTopicListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupTopicListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
