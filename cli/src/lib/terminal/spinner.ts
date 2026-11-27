import { color, symbols } from "../colors";

const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

function canAnimate(): boolean {
  return Boolean(process.stderr.isTTY && !process.env.NO_COLOR && !process.env.CI);
}

/** Inline progress on stderr so stdout stays clean for piping. */
export class Spinner {
  private message: string;
  private timer: ReturnType<typeof setInterval> | undefined;
  private frame = 0;
  private active = false;

  constructor(message: string) {
    this.message = message;
  }

  start(): this {
    if (!canAnimate()) return this;
    this.active = true;
    this.render();
    this.timer = setInterval(() => {
      this.frame += 1;
      this.render();
    }, 90);
    return this;
  }

  update(message: string): void {
    this.message = message;
    if (this.active) this.render();
  }

  succeed(message: string): void {
    this.finish(`${symbols.check} ${message}`);
  }

  fail(message: string): void {
    this.finish(`${symbols.cross} ${color.red(message)}`);
  }

  stop(): void {
    this.finish("");
  }

  private finish(line: string): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
    if (this.active) {
      process.stderr.write(`\r\x1b[2K${line}\n`);
      this.active = false;
    } else if (line) {
      process.stderr.write(`${line}\n`);
    }
  }

  private render(): void {
    const frame = FRAMES[this.frame % FRAMES.length];
    process.stderr.write(`\r\x1b[2K${color.cyan(frame)} ${this.message}`);
  }
}

export function createSpinner(message: string): Spinner {
  return new Spinner(message);
}