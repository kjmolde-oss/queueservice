import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymentMethod } from "./payment.method.entity";
import { PaymentMethodCategoryFee } from "./payment.method.category.fee.entity";

@Index("PK_PaymentCategory", ["id"], { unique: true })
@Entity("PaymentCategory", { schema: "dbo" })
export class PaymentCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("varchar", { name: "Logo", nullable: true, length: 255 })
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
