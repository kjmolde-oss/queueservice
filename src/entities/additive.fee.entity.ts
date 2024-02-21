import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionFee } from "./transaction.fee.entity";

@Index("PK_AddiviteFee", ["additiveFeeId"], { unique: true })
@Entity("AdditiveFee", { schema: "dbo", database: "TraxionPayCoreDB" })
export class AdditiveFee {
  @PrimaryGeneratedColumn({ type: "int", name: "AdditiveFeeID" })
  additiveFeeId: number;

  @Column("money", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("int", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  /*
  @ManyToOne(
    () => TransactionFee,
    (transactionFee) => transactionFee.additiveFees
  )
  @JoinColumn([{ name: "FeeID", referencedColumnName: "feeId" }])
  fee: TransactionFee;
  */
}
