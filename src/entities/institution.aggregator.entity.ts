import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Institution } from "./institution.entity";
import { Aggregator } from "./aggregator.entity";
import { ThirdPartyCost } from "./third.party.cost.entity";

@Index("ix_InstitutionAggregator", ["institutionId", "aggregatorId"], {})
@Index(
  "ix_InstitutionAggregator_InstitutionID_IsPrimaryAggregator_AggregatorID",
  ["institutionId", "isPrimaryAggregator", "aggregatorId"],
  {}
)
@Index("PK_Institution_Aggregator", ["institutionAggregatorId"], {
  unique: true,
})
@Entity("InstitutionAggregator", { schema: "dbo", database: "TraxionPayCoreDB" })
export class InstitutionAggregator {
  @PrimaryGeneratedColumn({ type: "int", name: "InstitutionAggregatorID" })
  institutionAggregatorId: number;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("int", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @Column("nvarchar", { name: "Logo", nullable: true, length: 1000 })
  logo: string | null;

  @Column("nvarchar", { name: "SecondaryLogo", nullable: true, length: 1000 })
  secondaryLogo: string | null;

  @Column("varchar", {
    name: "AggregatorGivenCode",
    nullable: true,
    length: 100,
  })
  aggregatorGivenCode: string | null;

  @Column("tinyint", { name: "IsPrimaryAggregator", nullable: true })
  isPrimaryAggregator: number | null;

  @Column("int", { name: "OrderOfPreference", nullable: true })
  orderOfPreference: number | null;

  @Column("int", { name: "Status", nullable: true, default: () => "(0)" })
  status: number | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.institutionAggregators
  )
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;

  /*
  @ManyToOne(
    () => Aggregator,
    (aggregator) => aggregator.institutionAggregators
  )
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "aggregatorId" }])
  aggregator: Aggregator;
  */
  @OneToMany(
    () => ThirdPartyCost,
    (thirdPartyCost) => thirdPartyCost.institutionAggregator
  )
  thirdPartyCosts: ThirdPartyCost[];
}
