window.__ENV__ = window.__ENV__ || {
  VITE_API_URL: 'http://localhost:3000/api',
  VITE_OTEL_EXPORTER_OTLP_ENDPOINT: 'http://localhost:30081/v1/traces',
  VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: 'http://localhost:30081/v1/traces',
  VITE_OTEL_SERVICE_NAME: 'neighborbuy-frontend',
  VITE_OTEL_DISABLED: 'false',
};
