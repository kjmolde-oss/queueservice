import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { PaymeLinkTransactionData } from "./payme.link.transaction.data.entity";
import { Institution } from "./institution.entity";
import { PaymePaymentCategory } from "./payme.payment.category.entity";

@Index("PK_PaymePaymentMethod", ["paymePaymentMethodId"], { unique: true })
@Entity("PaymePaymentMethod", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymePaymentMethod {
  @Column("int", { primary: true, name: "PaymePaymentMethodID" })
  paymePaymentMethodId: number;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @OneToMany(
    () => PaymeLinkTransactionData,
    (paymeLinkTransactionData) => paymeLinkTransactionData.paymePaymentMethod
  )
  paymeLinkTransactionData: PaymeLinkTransactionData[];

  @ManyToOne(
    () => Institution,
    (institution) => institution.paymePaymentMethods
  )
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;

  @ManyToOne(
    () => PaymePaymentCategory,
    (paymePaymentCategory) => paymePaymentCategory.paymePaymentMethods
  )
  @JoinColumn([
    {
      name: "PaymePaymentCategoryID",
      referencedColumnName: "paymePaymentCategoryId",
    },
  ])
  paymePaymentCategory: PaymePaymentCategory;
}
