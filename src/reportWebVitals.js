const reportWebVitals = onPerfEntry => {
  if (typeof onPerfEntry !== 'function') return undefined;
  return import('web-vitals').then(({ onCLS, onINP, onFCP, onLCP, onTTFB }) => {
    [onCLS, onINP, onFCP, onLCP, onTTFB].forEach(report => report(onPerfEntry));
  }).catch(error => {
    // Optional telemetry must not break the editable table if its chunk fails.
    console.warn('Не удалось запустить метрики производительности:', error);
  });
};

export default reportWebVitals;
