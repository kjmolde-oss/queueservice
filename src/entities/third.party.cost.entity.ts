import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { InstitutionAggregator } from "./institution.aggregator.entity";
import { ThirdPartyDto } from "src/dtos/third.party.dto";

@Index("PK_ThirdPartyCost", ["thirdPartyCostId"], { unique: true })
@Entity("ThirdPartyCost", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ThirdPartyCost {
  @PrimaryGeneratedColumn({ type: "int", name: "ThirdPartyCostID" })
  thirdPartyCostId: number;

  @Column("decimal", { name: "Floor", nullable: true, precision: 18, scale: 4 })
  floor: number | null;

  @Column("decimal", {
    name: "Ceiling",
    nullable: true,
    precision: 18,
    scale: 4,
  })
  ceiling: number | null;

  @Column("money", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("int", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("int", { name: "ProductID", nullable: true })
  productId: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(
    () => InstitutionAggregator,
    (institutionAggregator) => institutionAggregator.thirdPartyCosts
  )
  @JoinColumn([
    {
      name: "InstitutionAggregatorID",
      referencedColumnName: "institutionAggregatorId",
    },
  ])
  institutionAggregator: InstitutionAggregator;

  toDto(): ThirdPartyDto {
    const record = new ThirdPartyDto();
    record.thirdPartyCostId = this.thirdPartyCostId;
    record.floor = this.floor;
    record.ceiling = this.ceiling;
    record.feeAmount = this.feeAmount;
    record.feeType = this.feeType;
    record.productId = this.productId;
    record.versionNumber = this.versionNumber;
    record.institutionAggregator = this.institutionAggregator;
    return record;
  } 
}
