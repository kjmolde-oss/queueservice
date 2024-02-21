import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "./product.entity";

@Index("PK_ProductTransactionFee", ["productFeeId"], { unique: true })
@Entity("ProductTransactionFee", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ProductTransactionFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ProductFeeID" })
  productFeeId: string;

  @Column("money", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("money", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("money", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("int", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("money", { name: "SplitFeeToTpay", nullable: true })
  splitFeeToTpay: number | null;

  @Column("int", { name: "FeeProcessType", nullable: true })
  feeProcessType: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(() => Product, (product) => product.productTransactionFees)
  @JoinColumn([{ name: "ProductID", referencedColumnName: "productId" }])
  product: Product;
}
