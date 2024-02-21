import { Column, Entity, Index, OneToMany } from "typeorm";
import { PaymePaymentCategoryFee } from "./payme.payment.category.fee.entity";
import { PaymePaymentMethod } from "./payme.payment.method.entity";

@Index("PK_PaymePaymentCategory", ["paymePaymentCategoryId"], { unique: true })
@Entity("PaymePaymentCategory", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymePaymentCategory {
  @Column("int", { primary: true, name: "PaymePaymentCategoryID" })
  paymePaymentCategoryId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 500 })
  description: string | null;

  @Column("varchar", { name: "Logo", nullable: true, length: 250 })
  logo: string | null;

  @OneToMany(
    () => PaymePaymentCategoryFee,
    (paymePaymentCategoryFee) => paymePaymentCategoryFee.paymePaymentCategory
  )
  paymePaymentCategoryFees: PaymePaymentCategoryFee[];

  @OneToMany(
    () => PaymePaymentMethod,
    (paymePaymentMethod) => paymePaymentMethod.paymePaymentCategory
  )
  paymePaymentMethods: PaymePaymentMethod[];
}
