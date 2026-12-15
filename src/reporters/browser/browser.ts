import type { LogObj, Reporter } from '../../logger.h';
import type { BrowserReporterFormatter } from './formatters';
import {
  browserReporterPlainFormatter,
  browserReporterStyledFormatter,
} from './formatters';

export type BrowserReporterOptions = {
  /**
   * Enables styling of log messages with CSS (`%c` console formatting).
   *
   * Disable it when logs are read from the console by external tools
   * (e.g. Sentry console integrations) which cannot apply console styles
   * and show raw `%c` placeholders and style strings instead.
   *
   * @default true
   */
  styled?: boolean;
};

export class BrowserReporter implements Reporter {
  private formatter: BrowserReporterFormatter;

  constructor({ styled = true }: BrowserReporterOptions = {}) {
    this.formatter = styled
      ? browserReporterStyledFormatter
      : browserReporterPlainFormatter;
  }

  log(logObj: LogObj) {
    const consoleLogFn =
      // eslint-disable-next-line no-nested-ternary, no-console
      logObj.level < 20
        ? console.error
        : logObj.level === 20
          ? console.warn
          : function log(...args) {
              console.groupCollapsed(...args);
              console.trace('trace');
              console.groupEnd();
            };

    // Log to the console
    consoleLogFn.call(console, ...this.formatter(logObj));
  }
}
