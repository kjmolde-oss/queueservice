import { Column, Entity, Index, OneToMany } from "typeorm";
import { TransactionCodeDetail } from "./transaction.code.detail.entity";

@Index("PK_transaction_type", ["transactionTypeId"], { unique: true })
@Entity("TransactionType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionType {
  @Column("int", { primary: true, name: "TransactionTypeId" })
  transactionTypeId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 300 })
  description: string | null;

  @Column("varchar", { name: "CommonDescription", nullable: true, length: 50 })
  commonDescription: string | null;

  @Column("int", { name: "CommonDescriptionID", nullable: true })
  commonDescriptionId: number | null;

  @Column("int", { name: "EntryType" })
  entryType: number;

  @OneToMany(
    () => TransactionCodeDetail,
    (transactionCodeDetail) => transactionCodeDetail.transactionType
  )
  transactionCodeDetails: TransactionCodeDetail[];
}
