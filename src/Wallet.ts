import { createSign, generateKeyPairSync } from "crypto";
import { Transaction } from "./Transaction";

export class Wallet {
  private publicKey: string;
  private privateKey: string;

  constructor() {
    const { publicKey, privateKey } = generateKeyPairSync("ec", {
      namedCurve: "secp256k1",
      publicKeyEncoding: { type: "spki", format: "pem" },
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });

    this.publicKey = publicKey;
    this.privateKey = privateKey;
  }

  public signTransaction(tx: Transaction) {
    if (tx.from !== this.publicKey) {
      throw new Error("Cannot sign transactions for other wallets");
    }

    const sign = createSign("SHA256");
    sign.update(tx.calculateHash());
    sign.end();

    tx.signature = sign.sign(this.privateKey, "hex");
  }
  public getPublicKey(): string {
    return this.publicKey;
  }
}
