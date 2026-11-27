import { color } from "../colors";

export interface TableColumn {
  header: string;
  align?: "left" | "right";
  minWidth?: number;
}

interface BoxStyle {
  rich: boolean;
  tl: string;
  tr: string;
  bl: string;
  br: string;
  h: string;
  v: string;
  t: string;
  m: string;
  b: string;
  l: string;
  r: string;
}

const BOX: BoxStyle = {
  rich: true,
  tl: "╭",
  tr: "╮",
  bl: "╰",
  br: "╯",
  h: "─",
  v: "│",
  t: "┬",
  m: "┼",
  b: "┴",
  l: "├",
  r: "┤",
};

const PLAIN: BoxStyle = {
  rich: false,
  tl: "",
  tr: "",
  bl: "",
  br: "",
  h: "-",
  v: "",
  t: "",
  m: "",
  b: "",
  l: "",
  r: "",
};

function useRichBoxes(): boolean {
  return Boolean(process.stdout.isTTY && !process.env.NO_COLOR);
}

export function stripAnsi(text: string): string {
  return text.replace(/\x1b\[[0-9;]*m/g, "");
}

function visibleWidth(text: string): number {
  return stripAnsi(text).length;
}

function padCell(text: string, width: number, align: "left" | "right"): string {
  const pad = Math.max(0, width - visibleWidth(text));
  return align === "right" ? `${" ".repeat(pad)}${text}` : `${text}${" ".repeat(pad)}`;
}

function columnWidths(columns: TableColumn[], rows: string[][]): number[] {
  return columns.map((col, index) => {
    const headerW = visibleWidth(col.header);
    const dataW = rows.reduce((max, row) => Math.max(max, visibleWidth(row[index] ?? "")), 0);
    return Math.max(col.minWidth ?? 0, headerW, dataW);
  });
}

function joinRow(cells: string[], widths: number[], box: BoxStyle): string {
  if (!box.rich) {
    return cells.map((cell, i) => padCell(cell, widths[i], "left")).join("  ");
  }
  return `${box.v} ${cells.map((cell, i) => padCell(cell, widths[i], "left")).join(` ${box.v} `)} ${box.v}`;
}

function horizontalBar(widths: number[], left: string, mid: string, right: string, fill: string): string {
  return left + widths.map((w) => fill.repeat(w + 2)).join(mid) + right;
}

/**
 * Renders a titled box with a header row and body rows. Falls back to plain
 * columns when stdout is not a TTY.
 */
export function boxedTable(title: string | undefined, columns: TableColumn[], rows: string[][]): void {
  if (rows.length === 0) return;

  const box = useRichBoxes() ? BOX : PLAIN;
  const widths = columnWidths(columns, rows);
  const headerCells = columns.map((col, i) => color.bold(padCell(col.header, widths[i], col.align ?? "left")));

  const lines: string[] = [];

  if (box.rich) {
    if (title) {
      const inner = Math.max(visibleWidth(title) + 2, widths.reduce((a, w) => a + w + 3, -1));
      lines.push(`${box.tl}${box.h} ${color.bold(title)} ${box.h.repeat(Math.max(0, inner - visibleWidth(title) - 2))}${box.tr}`);
    } else {
      lines.push(horizontalBar(widths, box.tl, box.t, box.tr, box.h));
    }
    lines.push(joinRow(headerCells, widths, box));
    lines.push(horizontalBar(widths, box.l, box.m, box.r, box.h));
    for (const row of rows) {
      lines.push(joinRow(row, widths, box));
    }
    lines.push(horizontalBar(widths, box.bl, box.b, box.br, box.h));
  } else {
    if (title) lines.push(`${title}`);
    lines.push(joinRow(headerCells, widths, box));
    if (title) lines.push("");
    for (const row of rows) {
      lines.push(joinRow(row, widths, box));
    }
  }

  for (const line of lines) console.log(line);
}

/** Two-column facts panel (labels dim). */
export function keyValuePanel(title: string, pairs: Array<{ label: string; value: string }>): void {
  const box = useRichBoxes() ? BOX : PLAIN;
  const labelWidth = pairs.reduce((max, p) => Math.max(max, visibleWidth(p.label)), 0);

  const rows = pairs.map(({ label, value }) => {
    const padded = padCell(color.dim(label), labelWidth, "left");
    return `${padded}  ${value}`;
  });

  const lines: string[] = [];
  if (box.rich) {
    const innerWidth = Math.max(visibleWidth(title) + 2, ...rows.map(visibleWidth));
    lines.push(`${box.tl}${box.h} ${color.bold(title)} ${box.h.repeat(Math.max(0, innerWidth - visibleWidth(title)))}${box.tr}`);
    for (const row of rows) {
      const pad = Math.max(0, innerWidth - visibleWidth(row));
      lines.push(`${box.v} ${row}${" ".repeat(pad)} ${box.v}`);
    }
    lines.push(`${box.bl}${box.h.repeat(innerWidth + 2)}${box.br}`);
  } else {
    lines.push(title);
    for (const { label, value } of pairs) {
      lines.push(`${label.padEnd(labelWidth)}  ${value}`);
    }
  }

  for (const line of lines) console.log(line);
}