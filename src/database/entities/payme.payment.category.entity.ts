import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymePaymentMethod } from "./payme.payment.method.entity";
import { PaymePaymentCategoryFee } from "./payme.payment.category.fee.entity";

@Index("PK_PaymePaymentCategory", ["id"], { unique: true })
@Entity("PaymePaymentCategory", { schema: "dbo" })
export class PaymePaymentCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("varchar", { name: "Logo", nullable: true, length: 255 })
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
