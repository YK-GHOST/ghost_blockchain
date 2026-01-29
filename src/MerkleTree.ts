import { createHash } from "crypto";

export class MerkleTree {
  private leaves: string[];
  private merkleRoot: string = "";

  constructor(transactions: string[]) {
    if (transactions.length == 0) {
      this.leaves = [MerkleTree.hash("")];
    } else {
      this.leaves = transactions.map((data) => MerkleTree.hash(data));
    }

    this.buildTree();
  }

  private buildTree() {
    let n: number = this.leaves.length;
    const merkleArray: string[] = [...this.leaves];
    while (n > 1) {
      for (let i = 0; i < n; i += 2) {
        let left = merkleArray[i]!;
        let right = merkleArray[Math.min(i + 1, n - 1)];
        merkleArray[Math.floor(i / 2)] = MerkleTree.hash(`${left}:${right}`);
      }
      n = Math.floor((n + 1) / 2);
    }
    this.merkleRoot = merkleArray[0]!;
  }

  public generateMerkleProof(index: number): string[] {
    let idx: number = index;
    let n: number = this.leaves.length;
    const merkleArray: string[] = [...this.leaves];
    const proof: string[] = [];

    while (n > 1) {
      let k = idx % 2 == 0 ? Math.min(idx + 1, n - 1) : idx - 1;
      idx = Math.floor(idx / 2);
      proof.push(merkleArray[k]!);
      for (let i = 0; i < n; i += 2) {
        let left = merkleArray[i]!;
        let right = merkleArray[Math.min(i + 1, n - 1)];
        merkleArray[Math.floor(i / 2)] = MerkleTree.hash(`${left}:${right}`);
      }
      n = Math.floor((n + 1) / 2);
    }

    return proof;
  }

  public verifyMerkleProof(index: number, proof: string[]): boolean {
    let idx: number = index;
    let H: string = this.leaves[idx]!;
    for (const p of proof) {
      let left: string = idx % 2 == 0 ? H : p;
      let right: string = idx % 2 == 0 ? p : H;
      idx = Math.floor(idx / 2);
      H = MerkleTree.hash(`${left}:${right}`);
    }

    return H === this.merkleRoot;
  }

  public getMerkleRoot() {
    return this.merkleRoot;
  }

  private static hash(data: string): string {
    return createHash("sha256").update(data).digest("hex");
  }
}
