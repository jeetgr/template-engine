import { RuntimeError } from "./runtime-error";

export class UndefinedVariableError extends RuntimeError {
  constructor(name: string, line: number, col: number) {
    super(`'${name}' is not defined`, line, col);
    this.name = "UndefinedVariableError";
  }
}
