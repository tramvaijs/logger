import { LEVELS } from '../../constants';
import type { LogObj } from '../../logger.h';
import {
  browserReporterPlainFormatter,
  browserReporterStyledFormatter,
} from './formatters';

jest.setSystemTime(0);

describe('@tinkoff/logger/reporters/browser/formatters', () => {
  const logObj: LogObj = {
    level: LEVELS.error,
    name: 'test',
    date: new Date(0),
    type: 'error',
    args: ['message', { data: 'extra' }],
  };

  describe('browserReporterStyledFormatter', () => {
    it('should decorate a string message with badge and css', () => {
      const [format, css, reset, ...rest] =
        browserReporterStyledFormatter(logObj);

      expect(format).toBe('%ctest:error%c message');
      expect(css).toEqual(expect.stringContaining('#c0392b'));
      expect(reset).toBe('');
      expect(rest).toEqual([{ data: 'extra' }]);
    });

    it('should pick color by log level', () => {
      const [, warnCss] = browserReporterStyledFormatter({
        ...logObj,
        level: LEVELS.warn,
      });
      const [, infoCss] = browserReporterStyledFormatter({
        ...logObj,
        level: LEVELS.info,
      });

      expect(warnCss).toEqual(expect.stringContaining('#f39c12'));
      expect(infoCss).toEqual(expect.stringContaining('#00BCD4'));
    });

    it('should keep a non-string first argument as is', () => {
      const error = new Error('some error');

      expect(
        browserReporterStyledFormatter({ ...logObj, args: [error] })
      ).toEqual(['%ctest:error', expect.stringContaining('background'), error]);
    });
  });

  describe('browserReporterPlainFormatter', () => {
    it('should prepend a string message with a plain text prefix', () => {
      expect(browserReporterPlainFormatter(logObj)).toEqual([
        '[test:error] message',
        { data: 'extra' },
      ]);
    });

    it('should keep a non-string first argument as is', () => {
      const error = new Error('some error');

      expect(
        browserReporterPlainFormatter({ ...logObj, args: [error] })
      ).toEqual(['[test:error]', error]);
    });

    it('should not contain console style directives', () => {
      const result = browserReporterPlainFormatter(logObj);

      expect(result[0]).toEqual(expect.not.stringContaining('%c'));
      expect(result).toHaveLength(2);
    });
  });
});
