import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymentCategory } from "./payment.category.entity";
import { Institution } from "./institution.entity";

@Index("PK_PaymentMethod", ["id"], { unique: true })
@Entity("PaymentMethod", { schema: "dbo" })
export class PaymentMethod {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @ManyToOne(
    () => PaymentCategory,
    (paymentCategory) => paymentCategory.paymentMethods
  )
  @JoinColumn([{ name: "PaymentCategoryID", referencedColumnName: "id" }])
  paymentCategory: PaymentCategory;

  @ManyToOne(() => Institution, (institution) => institution.paymentMethods)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;
}
