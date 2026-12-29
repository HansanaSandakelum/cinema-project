type Level = 'debug' | 'info' | 'warn' | 'error';

/** Never pass personal details, tokens or ticket codes. */
function write(level: Level, area: string, message: string, details?: Record<string, unknown>) {
  if (level === 'debug' && !import.meta.env.DEV) return;
  const line = `[${area}] ${message}`;
  if (details) console[level](line, details);
  else console[level](line);
}

/** Makes a logger for one area, so that lines read "[booking] hold created". */
export const createLogger = (area: string) => ({
  debug: (message: string, details?: Record<string, unknown>) =>
    write('debug', area, message, details),
  info: (message: string, details?: Record<string, unknown>) =>
    write('info', area, message, details),
  warn: (message: string, details?: Record<string, unknown>) =>
    write('warn', area, message, details),
  error: (message: string, details?: Record<string, unknown>) =>
    write('error', area, message, details),
});
