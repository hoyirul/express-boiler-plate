export class AppError extends Error {
  public type: "Validation" | "NotFound" | "Auth" | "Internal";
  public msgKey: string;

  public errors?: any;

  constructor(type: "Validation" | "NotFound" | "Auth" | "Internal", msgKey: string, errors?: any) {
    super(msgKey);
    this.type = type;
    this.msgKey = msgKey;
    this.errors = errors;
  }
}

export const ValidationError = (msgKey: string, errors?: any) => new AppError("Validation", msgKey, errors);
export const NotFoundError = (msgKey: string) => new AppError("NotFound", msgKey);
export const AuthError = (msgKey: string) => new AppError("Auth", msgKey);
export const InternalError = (msgKey: string) => new AppError("Internal", msgKey);
