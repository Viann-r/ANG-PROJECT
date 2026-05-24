import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { P404 } from './p404';

describe('P404', () => {
  let component: P404;
  let fixture: ComponentFixture<P404>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [P404],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(P404);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
