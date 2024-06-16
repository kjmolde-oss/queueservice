import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Brand } from "./brand.entity";

@Index("PK_BrandRevenue", ["id"], { unique: true })
@Entity("BrandRevenue", { schema: "dbo" })
export class BrandRevenue {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("int", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("int", { name: "Revenue", nullable: true })
  revenue: number | null;

  @Column("int", { name: "ConvenienceFee", nullable: true })
  convenienceFee: number | null;

  @Column("int", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("int", { name: "SplitFeeToTraxionPay", nullable: true })
  splitFeeToTraxionPay: number | null;

  @Column("int", { name: "FeeProcessType", nullable: true })
  feeProcessType: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(() => Brand, (brand) => brand.brandRevenues)
  @JoinColumn([{ name: "BrandID", referencedColumnName: "id" }])
  brand: Brand;

  @Column("bigint", { name: "BrandID", nullable: true })
  brandId: number | null;
}
