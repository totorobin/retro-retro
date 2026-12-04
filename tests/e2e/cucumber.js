export default {
  paths: ['../../docs/scenarios/**/*.feature'],
  import: ['steps/**/*.ts', 'support/**/*.ts'],
  format: ['progress-bar', 'html:reports/cucumber-report.html', 'json:reports/cucumber-report.json'],
  formatOptions: { snippetInterface: 'async-await' },
  parallel: 0,
  retry: 0,
};
