'use strict';

module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    require: ['support/world.js', 'support/hooks.js', 'steps/**/*.js'],
    format: [
      'progress-bar',
      'html:reports/cucumber-report.html',
      'json:reports/cucumber-report.json',
    ],
  },
};
