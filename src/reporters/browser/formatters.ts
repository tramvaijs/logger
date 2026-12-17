import type { LogObj } from '../../logger.h';

/**
 * Maps a log object to the list of arguments passed to the console method
 * (`console.error`, `console.warn`, ...).
 */
export type BrowserReporterFormatter = (logObj: LogObj) => unknown[];

const DEFAULT_COLOR = '#7f8c8d'; // Gray

const LEVEL_COLOR_MAP: Record<number, string> = {
  0: '#c00046', // Red
  10: '#c0392b', // Red
  20: '#f39c12', // Yellow
  30: '#00BCD4', // Cyan
};

const getLabel = (logObj: LogObj) =>
  [logObj.name, logObj.type].filter(Boolean).join(':');

export const browserReporterStyledFormatter: BrowserReporterFormatter = (
  logObj
) => {
  const color = LEVEL_COLOR_MAP[logObj.level] || DEFAULT_COLOR;

  const css = `
      background: ${color};
      border-radius: 0.5em;
      color: white;
      font-weight: bold;
      padding: 2px 0.5em;
    `;

  const badge = `%c${getLabel(logObj)}`;

  const [firstArg, ...restArgs] = logObj.args;

  if (typeof firstArg === 'string') {
    return [
      `${badge}%c ${firstArg}`,
      css,
      // Empty string as style resets to default console style
      '',
      ...restArgs,
    ];
  }

  return [badge, css, ...logObj.args];
};

/**
 * Plain formatter without CSS styling. Useful when logs are read from the console
 * by external tools (e.g. Sentry console integrations) which cannot apply console
 * styles and show raw `%c` placeholders and style strings instead.
 */
export const browserReporterPlainFormatter: BrowserReporterFormatter = (
  logObj
) => {
  const prefix = `[${getLabel(logObj)}]`;

  const [firstArg, ...restArgs] = logObj.args;

  if (typeof firstArg === 'string') {
    return [`${prefix} ${firstArg}`, ...restArgs];
  }

  return [prefix, ...logObj.args];
};
