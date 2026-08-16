function timestamp(): string {
  return new Date().toISOString();
}

const logger = {
  info: (...args: unknown[]): void => console.log(`[${timestamp()}] INFO`, ...args),
  error: (...args: unknown[]): void => console.error(`[${timestamp()}] ERROR`, ...args),
};

export default logger;
