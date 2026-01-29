import { Block } from "./Block.js";
import { MerkleTree } from "./MerkleTree";
import { Transaction } from "./Transaction";
import { isTransactionValid } from "./verifcationUtil";

export class Blockchain {
  private chain: Block[];
  private pendingTransactions: Transaction[] = [];
  public difficulty: number;

  constructor(difficulty: number = 3) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
  }

  private createGenesisBlock(): Block {
    return new Block(0, [], "0");
  }

  addTransaction(tx: Transaction): void {
    if (!isTransactionValid(tx)) {
      throw new Error("Invalid transaction");
    }

    this.pendingTransactions.push(tx);
  }

  public getLatestBlock(): Block {
    return this.chain[this.chain.length - 1]!;
  }

  public isChainValid(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (!this.isBlockValid(current, previous)) {
        return false;
      }
    }
    return true;
  }

  public minePendingTransaction(): void {
    const block = new Block(
      this.chain.length,
      this.pendingTransactions,
      this.getLatestBlock().getHash(),
    );

    block.mineBlock(this.difficulty);

    if (!this.isBlockValid(block, this.getLatestBlock())) {
      throw new Error("Mined block failed validation");
    }

    this.chain.push(block);
    this.pendingTransactions = [];
  }

  public getChain(): Block[] {
    return this.chain;
  }

  private isBlockValid(block: Block, previousBlock?: Block): boolean {
    if (block.getHash() !== block.calculateHash()) {
      console.error("Block hash mismatch");
      return false;
    }

    const prefix = "0".repeat(this.difficulty);
    if (!block.getHash().startsWith(prefix)) {
      console.error("Block does not meet difficulty requirement");
      return false;
    }

    if (previousBlock) {
      if (block.getPreviousHash() !== previousBlock.getHash()) {
        console.error("Previous hash mismatch");
        return false;
      }

      if (block.getIndex() !== previousBlock.getIndex() + 1) {
        console.error("Block index not sequential");
        return false;
      }
    }

    const transactions = block.getTransactions();
    const txHashes = transactions.map((tx) => tx.calculateHash());
    const tree = new MerkleTree(txHashes);

    if (tree.getMerkleRoot() !== block.getMerkleRoot()) {
      console.error("Merkle root mismatch");
      return false;
    }

    if (block.getTimestamp() > Date.now() + 2 * 60 * 60 * 1000) {
      console.error("Block timestamp is too far in the future");
      return false;
    }

    if (previousBlock && block.getTimestamp() < previousBlock.getTimestamp()) {
      console.error("Block timestamp is before previous block");
      return false;
    }

    for (const tx of transactions) {
      if (tx.from === "SYSTEM") {
        continue;
      } else {
        if (!isTransactionValid(tx)) {
          console.error("Invalid transaction signature");
          return false;
        }

        if (tx.amount <= 0) {
          console.error("Invalid transaction amount");
          return false;
        }
      }
    }

    return true;
  }
}
