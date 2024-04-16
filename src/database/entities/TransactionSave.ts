import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionSave_pkey", ["id"], { unique: true })
@Entity("TransactionSave", { schema: "public" })
export class TransactionSave {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("bigint", { name: "TrailsID", nullable: true })
  trailsId: string | null;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: string | null;
}
