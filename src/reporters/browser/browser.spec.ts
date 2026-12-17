import { LEVELS } from '../../constants';
import type { LogObj } from '../../logger.h';
import { BrowserReporter } from './browser';

jest.setSystemTime(0);

describe('@tinkoff/logger/reporters/browser', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should log inner error', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const error = new Error('outer error');
    Object.assign(error, {
      cause: new Error('inner error'),
    });

    const logObj: LogObj = {
      level: LEVELS.error,
      name: 'test error',
      date: new Date(0),
      type: 'error',
      args: [error],
    };

    const browserReporter = new BrowserReporter();

    browserReporter.log(logObj);

    // под капотом browser reporter вызывает console,
    // первые два аргумента - стилизация отображения
    // третий аргумент - это первый элемент в массиве args
    // eslint-disable-next-line no-console
    expect(console.error).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({
        cause: expect.objectContaining({
          message: expect.stringContaining('inner error'),
        }),
      })
    );
  });

  it('should use css styles by default', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const browserReporter = new BrowserReporter();

    browserReporter.log({
      level: LEVELS.error,
      name: 'test',
      date: new Date(0),
      type: 'error',
      args: ['message'],
    });

    // eslint-disable-next-line no-console
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('%c'),
      expect.stringContaining('background'),
      expect.anything()
    );
  });

  it('should not use css styles when styled is disabled and message is a string', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const browserReporter = new BrowserReporter({ styled: false });

    browserReporter.log({
      level: LEVELS.error,
      name: 'test',
      date: new Date(0),
      type: 'error',
      args: ['message', { data: 'extra' }],
    });

    // eslint-disable-next-line no-console
    expect(console.error).toHaveBeenCalledWith('[test:error] message', {
      data: 'extra',
    });
  });

  it('should not use css styles when styled is disabled and first argument is not a string', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const error = new Error('some error');
    const browserReporter = new BrowserReporter({ styled: false });

    browserReporter.log({
      level: LEVELS.error,
      name: 'test',
      date: new Date(0),
      type: 'error',
      args: [error],
    });

    // eslint-disable-next-line no-console
    expect(console.error).toHaveBeenCalledWith('[test:error]', error);
  });
});
