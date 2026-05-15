import { RuntimeError } from "./runtime-error";

export class IncludeError extends RuntimeError {
  constructor(message: string, line: number, col: number) {
    super(message, line, col);
    this.name = "IncludeError";
  }
}
