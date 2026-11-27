import { color, symbols } from "./colors";

export { createSpinner, Spinner } from "./terminal/spinner";
export { boxedTable, keyValuePanel, type TableColumn } from "./terminal/table";

/** Consistent terminal output for user-facing CLI text. */
export function blank(): void {
  console.log();
}

export function line(text = ""): void {
  console.log(text);
}

export function heading(text: string): void {
  console.log(color.bold(text));
}

/** Section title with a trailing blank line (lists follow). */
export function section(text: string): void {
  console.log(color.bold(text));
  console.log();
}

export function success(message: string): void {
  console.log(`${symbols.check} ${message}`);
}

export function warn(message: string): void {
  console.log(`${symbols.warn} ${message}`);
}

export function hint(message: string): void {
  console.log(color.dim(message));
}

export function indent(text: string, columns = 2): void {
  console.log(`${" ".repeat(columns)}${text}`);
}

export function link(url: string): string {
  return color.cyan(url);
}

export function bold(text: string): string {
  return color.bold(text);
}

/** Label, then an indented highlighted value on the next lines. */
export function labeledValue(label: string, value: string, { highlight = true }: { highlight?: boolean } = {}): void {
  blank();
  line(label);
  indent(highlight ? color.bold(value) : value);
  blank();
}

/** Non-fatal progress or context on stderr (e.g. `nvault run` injection). */
export function note(message: string): void {
  console.error(message);
}

export function die(message: string): void {
  console.error(color.red(message));
}