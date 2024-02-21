import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";

@Index("PK_TransactionCodeFeeTPAY", ["transactionCodeFeeTpayid"], {
  unique: true,
})
@Entity("TransactionCodeFeeTPAY", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionCodeFeeTpay {
  @PrimaryGeneratedColumn({ type: "int", name: "TransactionCodeFeeTPAYID" })
  transactionCodeFeeTpayid: number;

  @Column("money", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionCodeFeeTpays
  )
  @JoinColumn([
    { name: "TransactionCodeID", referencedColumnName: "transactionCodeId" },
  ])
  transactionCode: TransactionCode;
}
