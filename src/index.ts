import * as fs from "node:fs/promises";
import * as path from "node:path";

import { IncludeError } from "./errors";
import { evaluate } from "./evaluator";
import type { EvalOptions } from "./evaluator/types";
import type { FilterFn, FilterRegistry } from "./filters/types";
import { tokenize } from "./lexer";
import { parse } from "./parser";
import type { TemplateNode } from "./parser/types";

export type TemplateEngineOptions = {
  baseDir?: string;
  strict?: boolean;
  trimBlocks?: boolean;
  globals?: Record<string, unknown>;
};

export type TemplateEngine = {
  render: (source: string, data?: Record<string, unknown>) => string;
  renderFile: (
    filePath: string,
    data?: Record<string, unknown>,
  ) => Promise<string>;
  registerFilter: (name: string, fn: FilterFn) => void;
};

const astCache = new Map<string, TemplateNode>();

export const createTemplateEngine = (
  options: TemplateEngineOptions = {},
): TemplateEngine => {
  const customFilters: FilterRegistry = {};

  const render = (
    source: string,
    data: Record<string, unknown> = {},
  ): string => {
    const tokens = tokenize(source, { trimBlocks: options.trimBlocks });
    const ast = parse(tokens);
    const evalOptions: EvalOptions = {
      strict: options.strict ?? false,
      baseDir: options.baseDir,
      filters: customFilters,
    };

    return evaluate(ast, {
      globals: options.globals ?? {},
      locals: data,
      options: evalOptions,
      includeChain: [],
    });
  };

  const renderFile = async (
    filePath: string,
    data: Record<string, unknown> = {},
  ): Promise<string> => {
    const fullPath = options.baseDir
      ? path.resolve(options.baseDir, filePath)
      : path.resolve(filePath);

    let ast = astCache.get(fullPath);
    if (!ast) {
      let source: string;
      try {
        source = await fs.readFile(fullPath, "utf-8");
      } catch {
        throw new IncludeError(`Failed to include '${filePath}'`, 0, 0);
      }
      const tokens = tokenize(source, { trimBlocks: options.trimBlocks });
      ast = parse(tokens);
      astCache.set(fullPath, ast);
    }

    const evalOptions: EvalOptions = {
      strict: options.strict ?? false,
      baseDir: options.baseDir,
      filters: customFilters,
    };

    return evaluate(ast, {
      globals: options.globals ?? {},
      locals: data,
      options: evalOptions,
      includeChain: [fullPath],
      filename: fullPath,
    });
  };

  const registerFilter = (name: string, fn: FilterFn): void => {
    customFilters[name] = fn;
  };

  return {
    render,
    renderFile,
    registerFilter,
  };
};
