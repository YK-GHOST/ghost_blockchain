import { Blockchain } from "./Blockchain";
import { Transaction } from "./Transaction";
import { Wallet } from "./Wallet";

const ghost = new Wallet();
const yuri = new Wallet();

const blockchain = new Blockchain();

const tx1 = new Transaction(ghost.getPublicKey(), yuri.getPublicKey(), 1000);
ghost.signTransaction(tx1);
const tx2 = new Transaction(yuri.getPublicKey(), ghost.getPublicKey(), 500);
yuri.signTransaction(tx2);

blockchain.addTransaction(tx1);
blockchain.addTransaction(tx2);

blockchain.minePendingTransaction();

console.log(blockchain.getChain());
