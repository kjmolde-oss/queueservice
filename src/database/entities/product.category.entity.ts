import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "./product.entity";
import { ProductType } from "./product.type.entity";
import { TransactionDetailPayment } from "./transaction.detail.payment.entity";
import { EloadProvider } from "./eload.provider.entity";

@Index("PK_ProductCategory", ["id"], { unique: true })
@Entity("ProductCategory", { schema: "dbo" })
export class ProductCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(
    () => EloadProvider,
    (eloadProvider) => eloadProvider.productCategory
  )
  eloadProviders: EloadProvider[];

  @OneToMany(() => Product, (product) => product.productCategory)
  products: Product[];

  @ManyToOne(() => ProductType, (productType) => productType.productCategories)
  @JoinColumn([{ name: "ProductTypeID", referencedColumnName: "id" }])
  productType: ProductType;

  @Column("bigint", { name: "ProductTypeID", nullable: true })
  productTypeId: number | null;

  @OneToMany(
    () => TransactionDetailPayment,
    (transactionDetailPayment) => transactionDetailPayment.productCategory
  )
  transactionDetailPayments: TransactionDetailPayment[];
}
