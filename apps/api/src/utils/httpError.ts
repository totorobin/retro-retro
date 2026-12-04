export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const notFound = (what: string) => new HttpError(404, `${what} introuvable`);
export const forbidden = (message = 'Action non autorisée') => new HttpError(403, message);
export const badRequest = (message: string) => new HttpError(400, message);
