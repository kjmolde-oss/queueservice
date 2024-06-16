import {
  Entity,
  Index,
  JoinColumn,
  Column,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";
import { TransactionType } from "./transaction.type.entity";

@Index("PK_TransactionCodeTypeRelation", ["id"], { unique: true })
@Entity("TransactionCodeTypeRelation", { schema: "dbo" })
export class TransactionCodeTypeRelation {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionCodeTypeRelations
  )
  @JoinColumn([{ name: "TransactionCodeID", referencedColumnName: "id" }])
  transactionCode: TransactionCode;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: number | null;

  @ManyToOne(
    () => TransactionType,
    (transactionType) => transactionType.transactionCodeTypeRelations
  )
  @JoinColumn([{ name: "TransactionTypeID", referencedColumnName: "id" }])
  transactionType: TransactionType;

  @Column("bigint", { name: "TransactionTypeID", nullable: true })
  transactionTypeId: number | null;
}
