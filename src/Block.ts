import { createHash } from "crypto";
import { MerkleTree } from "./MerkleTree";
import { Transaction } from "./Transaction";

export class Block {
  private index: number;
  private timestamp: number;
  private transactions: Transaction[];
  private previousHash: string;
  private merkleRoot: string;
  private hash: string;
  private nonce: number = 0;

  constructor(
    index: number,
    transactions: Transaction[],
    previousHash: string,
  ) {
    this.index = index;
    this.timestamp = Date.now();
    this.transactions = transactions;
    this.previousHash = previousHash;

    const txHashes = transactions.map((tx) => tx.calculateHash());
    const tree = new MerkleTree(txHashes);
    this.merkleRoot = tree.getMerkleRoot();

    this.hash = this.calculateHash();
  }

  public mineBlock(difficulty: number) {
    const target = "0".repeat(difficulty);
    while (!this.hash.startsWith(target)) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }

  public calculateHash(): string {
    return createHash("sha256")
      .update(
        `${this.index}${this.timestamp}${this.previousHash}${this.merkleRoot}${this.nonce}`,
      )
      .digest("hex");
  }

  public getIndex(): number {
    return this.index;
  }

  public getTimestamp(): number {
    return this.timestamp;
  }

  public getTransactions(): Transaction[] {
    return this.transactions;
  }

  public getPreviousHash(): string {
    return this.previousHash;
  }

  public getMerkleRoot(): string {
    return this.merkleRoot;
  }

  public getHash(): string {
    return this.hash;
  }

  public getNonce(): number {
    return this.nonce;
  }
}
