import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Brand } from "./brand.entity";

@Index("PK_BrandRevenue", ["brandRevenueId"], { unique: true })
@Entity("BrandRevenue", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BrandRevenue {
  @PrimaryGeneratedColumn({ type: "int", name: "BrandRevenueID" })
  brandRevenueId: number;

  @Column("decimal", { name: "Floor", nullable: true, precision: 16, scale: 4 })
  floor: number | null;

  @Column("decimal", {
    name: "Ceiling",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  ceiling: number | null;

  @Column("decimal", {
    name: "Revenue",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  revenue: number | null;

  @Column("decimal", {
    name: "ConvenienceFee",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  convenienceFee: number | null;

  @Column("tinyint", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("decimal", {
    name: "SplitFeeToTraxionPay",
    nullable: true,
    precision: 16,
    scale: 2,
  })
  splitFeeToTraxionPay: number | null;

  @Column("tinyint", { name: "FeeProcessType", nullable: true })
  feeProcessType: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(() => Brand, (brand) => brand.brandRevenues)
  @JoinColumn([{ name: "BrandID", referencedColumnName: "brandId" }])
  brand: Brand;
}
