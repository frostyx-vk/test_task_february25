import reportWebVitals from './reportWebVitals';
import { onCLS, onINP, onFCP, onLCP, onTTFB } from 'web-vitals';
jest.mock('web-vitals', () => ({ onCLS: jest.fn(), onINP: jest.fn(), onFCP: jest.fn(), onLCP: jest.fn(), onTTFB: jest.fn() }));

test('without a callback, optional telemetry is not started', () => {
  expect(reportWebVitals()).toBeUndefined();
});

test('uses web-vitals v4 APIs, including INP', async () => {
  const callback = jest.fn();
  await reportWebVitals(callback);
  for (const register of [onCLS, onINP, onFCP, onLCP, onTTFB]) expect(register).toHaveBeenCalledWith(callback);
});
