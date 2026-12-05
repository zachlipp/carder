export class AnkiUnreachableError extends Error {
  constructor(endpoint: string, options?: ErrorOptions) {
    super(`AnkiConnect unreachable at ${endpoint}`, options);
    this.name = "AnkiUnreachableError";
  }
}

export class AnkiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AnkiError";
  }
}
