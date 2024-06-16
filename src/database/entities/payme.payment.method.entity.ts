import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymeLinkTransactionData } from "./payme.link.transaction.data.entity";
import { PaymePaymentCategory } from "./payme.payment.category.entity";
import { Institution } from "./institution.entity";

@Index("PK_PaymePaymentMethod", ["id"], { unique: true })
@Entity("PaymePaymentMethod", { schema: "dbo" })
export class PaymePaymentMethod {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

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
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(
    () => PaymePaymentCategory,
    (paymePaymentCategory) => paymePaymentCategory.paymePaymentMethods
  )
  @JoinColumn([{ name: "PaymePaymentCategoryID", referencedColumnName: "id" }])
  paymePaymentCategory: PaymePaymentCategory;

  @Column("bigint", { name: "PaymePaymentCategoryID", nullable: true })
  paymePaymentCategoryId: number | null;
}
