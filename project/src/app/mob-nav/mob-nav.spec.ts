import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MobNav } from './mob-nav';

describe('MobNav', () => {
  let component: MobNav;
  let fixture: ComponentFixture<MobNav>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MobNav],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MobNav);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
