export class LexerError extends Error {
  constructor(message: string, line: number, col: number) {
    super(`LexerError: ${message} at line ${line}:${col}`);
    this.name = "LexerError";
  }
}
