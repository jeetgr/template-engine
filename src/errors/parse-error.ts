export class ParseError extends Error {
  constructor(message: string, line: number, col: number) {
    super(`ParseError: ${message} at line ${line}:${col}`);
    this.name = "ParseError";
  }
}
