import { Column, Entity, Index, OneToMany } from "typeorm";
import { PaymentMethod } from "./payment.method.entity";
import { PaymentMethodCategoryFee } from "./payment.method.category.fee.entity";

@Index("PK_PaymentCategory", ["paymentCategoryId"], { unique: true })
@Entity("PaymentCategory", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PaymentCategory {
  @Column("int", { primary: true, name: "PaymentCategoryID" })
  paymentCategoryId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("varchar", { name: "Logo", nullable: true, length: 250 })
  logo: string | null;

  @OneToMany(
    () => PaymentMethod,
    (paymentMethod) => paymentMethod.paymentCategory
  )
  paymentMethods: PaymentMethod[];

  @OneToMany(
    () => PaymentMethodCategoryFee,
    (paymentMethodCategoryFee) => paymentMethodCategoryFee.paymentCategory
  )
  paymentMethodCategoryFees: PaymentMethodCategoryFee[];
}
