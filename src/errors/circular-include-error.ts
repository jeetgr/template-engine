import { IncludeError } from "./include-error";

export class CircularIncludeError extends IncludeError {
  constructor(chain: string[], line: number, col: number) {
    super(`Circular include detected: ${chain.join(" → ")}`, line, col);
    this.name = "CircularIncludeError";
  }
}
