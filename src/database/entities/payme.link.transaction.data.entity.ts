import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymeLink } from "./payme.link.entity";
import { PaymePaymentMethod } from "./payme.payment.method.entity";
import { TransactionHeader } from "./transaction.header.entity";

@Index("PK_PaymeLinkTransactionData", ["id"], { unique: true })
@Entity("PaymeLinkTransactionData", { schema: "dbo" })
export class PaymeLinkTransactionData {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("datetime", { name: "DateTimeInitialize", nullable: true })
  dateTimeInitialize: Date | null;

  @Column("varchar", {
    name: "ReceiverPersonCode",
    nullable: true,
    length: 150,
  })
  receiverPersonCode: string | null;

  @Column("bit", { name: "IsTransact", nullable: true })
  isTransact: boolean | null;

  @ManyToOne(() => PaymeLink, (paymeLink) => paymeLink.paymeLinkTransactionData)
  @JoinColumn([{ name: "PaymeLinkID", referencedColumnName: "id" }])
  paymeLink: PaymeLink;

  @Column("bigint", { name: "PaymeLinkID", nullable: true })
  paymeLinkId: number | null;

  @ManyToOne(
    () => PaymePaymentMethod,
    (paymePaymentMethod) => paymePaymentMethod.paymeLinkTransactionData
  )
  @JoinColumn([{ name: "PaymePaymentMethodID", referencedColumnName: "id" }])
  paymePaymentMethod: PaymePaymentMethod;

  @Column("bigint", { name: "PaymePaymentMethodID", nullable: true })
  paymePaymentMethodId: number | null;

  @ManyToOne(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.paymeLinkTransactionData
  )
  @JoinColumn([{ name: "BatchReferenceID", referencedColumnName: "id" }])
  batchReference: TransactionHeader;

  @Column("bigint", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: number | null;
}
