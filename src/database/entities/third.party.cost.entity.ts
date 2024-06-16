import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "./product.entity";
import { InstitutionAggregator } from "./institution.aggregator.entity";

@Index("PK_ThirdPartyCost", ["id"], { unique: true })
@Entity("ThirdPartyCost", { schema: "dbo" })
export class ThirdPartyCost {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("int", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("int", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("int", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(
    () => InstitutionAggregator,
    (institutionAggregator) => institutionAggregator.thirdPartyCosts
  )
  @JoinColumn([{ name: "InstitutionAggregatorID", referencedColumnName: "id" }])
  institutionAggregator: InstitutionAggregator;

  @Column("bigint", { name: "InstitutionAggregatorID", nullable: true })
  institutionAggregatorId: number | null;

  @ManyToOne(() => Product, (product) => product.thirdPartyCosts)
  @JoinColumn([{ name: "ProductID", referencedColumnName: "id" }])
  product: Product;

  @Column("bigint", { name: "ProductID", nullable: true })
  productId: number | null;

  toDto(): any {}
}
