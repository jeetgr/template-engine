export class RuntimeError extends Error {
  constructor(
    message: string,
    line: number,
    col: number,
    file?: string,
    includedFrom?: string,
  ) {
    const location = file
      ? `in ${file}:${line} (included from ${includedFrom})`
      : `at line ${line}:${col}`;
    super(`RuntimeError: ${message} ${location}`);
    this.name = "RuntimeError";
  }
}
