import { createVerify } from "crypto";
import { Transaction } from "./Transaction";

export function isTransactionValid(tx: Transaction): boolean {
  if (tx.from === "SYSTEM") return true;

  if (!tx.signature || !tx.from) {
    return false;
  }

  const verify = createVerify("SHA256");
  verify.update(tx.calculateHash());
  verify.end();

  return verify.verify(tx.from, tx.signature, "hex");
}
