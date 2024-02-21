import {
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionType } from "./transaction.type.entity";
import { TransactionCode } from "./transaction.code.entity";

@Index("PK_transacton_code_details", ["id"], { unique: true })
@Entity("TransactionCodeDetail", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionCodeDetail {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @ManyToOne(
    () => TransactionType,
    (transactionType) => transactionType.transactionCodeDetails
  )
  @JoinColumn([
    { name: "TransactionTypeID", referencedColumnName: "transactionTypeId" },
  ])
  transactionType: TransactionType;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionCodeDetails
  )
  @JoinColumn([
    { name: "TransactionCodeID", referencedColumnName: "transactionCodeId" },
  ])
  transactionCode: TransactionCode;
}
