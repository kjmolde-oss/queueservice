import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";

@Index("PK_TransactionSave", ["id"], { unique: true })
@Entity("TransactionSave", { schema: "dbo" })
export class TransactionSave {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "TrailsID", nullable: true })
  trailsId: number | null;

  @ManyToOne(
    () => Wallet,
    (wallet) => wallet.transactionSaves
  )
  @JoinColumn([{ name: "WalletID", referencedColumnName: "id" }])
  wallet: Wallet;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: Date | null;
}
