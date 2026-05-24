import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { User } from './user';
import { AuthService } from '../../../exports';

describe('User', () => {
  let component: User;
  let fixture: ComponentFixture<User>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [User],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            clearTokens: () => {},
            getCurrentUser: () =>
              of({
                firstName: 'Test',
                lastName: 'User',
                age: 18,
                email: 'test@example.com',
                address: 'Tbilisi',
                phone: '555123456',
                zipcode: '0100',
                avatar: '',
                gender: 'MALE',
              }),
            updateUser: (data: unknown) => of(data),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(User);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
