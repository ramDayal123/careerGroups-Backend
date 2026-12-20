import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewBranchApplicationComponent } from './new-branch-application.component';

describe('NewBranchApplicationComponent', () => {
  let component: NewBranchApplicationComponent;
  let fixture: ComponentFixture<NewBranchApplicationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NewBranchApplicationComponent]
    });
    fixture = TestBed.createComponent(NewBranchApplicationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
