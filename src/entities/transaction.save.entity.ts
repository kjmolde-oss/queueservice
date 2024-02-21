import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";
import { Wallet } from "./wallet.entity";
import { TransactionSaveAttributes } from "./transaction.save.attributes.entity";

@Index("IX_TransactionSave", ["trailsId"], { unique: true })
@Index("PK_TransactionSave", ["transactionSaveId"], { unique: true })
@Entity("TransactionSave", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionSave {
  @PrimaryGeneratedColumn({ type: "int", name: "TransactionSaveID" })
  transactionSaveId: number;

  @Column("int", { name: "TrailsID", nullable: true, unique: true })
  trailsId: number | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: Date | null;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionSaves
  )
  @JoinColumn([
    { name: "TransactionCodeID", referencedColumnName: "transactionCodeId" },
  ])
  transactionCode: TransactionCode;

  @ManyToOne(() => Wallet, (wallet) => wallet.transactionSaves)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "walletId" }])
  wallet: Wallet;

  @OneToMany(
    () => TransactionSaveAttributes,
    (transactionSaveAttributes) => transactionSaveAttributes.transactionSave
  )
  transactionSaveAttributes: TransactionSaveAttributes[];
}
