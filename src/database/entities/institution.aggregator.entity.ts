import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ThirdPartyCost } from "./third.party.cost.entity";
import { Institution } from "./institution.entity";
import { Aggregator } from "./aggregator.entity";

@Index("PK_InstitutionAggregator", ["id"], { unique: true })
@Entity("InstitutionAggregator", { schema: "dbo" })
export class InstitutionAggregator {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Logo", nullable: true, length: 255 })
  logo: string | null;

  @Column("varchar", { name: "SecondaryLogo", nullable: true, length: 255 })
  secondaryLogo: string | null;

  @Column("varchar", {
    name: "AggregatorGivenCode",
    nullable: true,
    length: 150,
  })
  aggregatorGivenCode: string | null;

  @Column("bit", { name: "IsPrimaryAggregator", nullable: true })
  isPrimaryAggregator: boolean | null;

  @Column("int", { name: "OrderOfPreference", nullable: true })
  orderOfPreference: number | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.institutionAggregators
  )
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(
    () => Aggregator,
    (aggregator) => aggregator.institutionAggregators
  )
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @OneToMany(
    () => ThirdPartyCost,
    (thirdPartyCost) => thirdPartyCost.institutionAggregator
  )
  thirdPartyCosts: ThirdPartyCost[];
}
