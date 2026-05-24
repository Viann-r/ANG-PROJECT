import { routes } from './app.routes';

describe('app routes', () => {
  it('loads home when the root path opens', () => {
    expect(routes).toContainEqual({ path: '', redirectTo: 'home', pathMatch: 'full' });
  });

  it('has product details and protected profile routes', () => {
    expect(routes.some((route) => route.path === 'products/:id')).toBe(true);
    expect(routes.some((route) => route.path === 'profile' && route.canActivate?.length)).toBe(true);
  });
});
