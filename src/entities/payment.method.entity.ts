import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Institution } from "./institution.entity";
import { PaymentCategory } from "./payment.category.entity";

@Index("PK_PaymentMethod", ["paymentMethodId"], { unique: true })
@Entity("PaymentMethod", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymentMethod {
  @PrimaryGeneratedColumn({ type: "int", name: "PaymentMethodID" })
  paymentMethodId: number;

  @Column("int", { name: "IsActive", nullable: true })
  isActive: number | null;

  @ManyToOne(() => Institution, (institution) => institution.paymentMethods)
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;

  @ManyToOne(
    () => PaymentCategory,
    (paymentCategory) => paymentCategory.paymentMethods
  )
  @JoinColumn([
    { name: "PaymentCategoryID", referencedColumnName: "paymentCategoryId" },
  ])
  paymentCategory: PaymentCategory;
}
