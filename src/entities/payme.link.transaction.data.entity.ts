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
import { PaymeLinkPurpose } from "./payme.link.purpose.entity";

@Index("PK_PaymeLinkTransactionData", ["id"], { unique: true })
@Entity("PaymeLinkTransactionData", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymeLinkTransactionData {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("nvarchar", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("datetime", { name: "DateTimeInitialize", nullable: true })
  dateTimeInitialize: Date | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => PaymeLink, (paymeLink) => paymeLink.paymeLinkTransactionData)
  @JoinColumn([{ name: "PaymeLinkID", referencedColumnName: "paymeLinkId" }])
  paymeLink: PaymeLink;

  @ManyToOne(
    () => PaymePaymentMethod,
    (paymePaymentMethod) => paymePaymentMethod.paymeLinkTransactionData
  )
  @JoinColumn([
    {
      name: "PaymePaymentMethodID",
      referencedColumnName: "paymePaymentMethodId",
    },
  ])
  paymePaymentMethod: PaymePaymentMethod;

  @ManyToOne(
    () => PaymeLinkPurpose,
    (paymeLinkPurpose) => paymeLinkPurpose.paymeLinkTransactionData
  )
  @JoinColumn([{ name: "PaymePurposeID", referencedColumnName: "id" }])
  paymePurpose: PaymeLinkPurpose;
}
