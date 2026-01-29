import { createHash } from "crypto";

export class Transaction {
  constructor(
    public from: string,
    public to: string,
    public amount: number,
    public signature?: string,
  ) {}

  public calculateHash(): string {
    return createHash("sha256")
      .update(`${this.from}${this.to}${this.amount}`)
      .digest("hex");
  }
}
