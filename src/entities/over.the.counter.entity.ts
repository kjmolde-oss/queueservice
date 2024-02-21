import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { OtcInstruction } from "./otc.instruction.entity";
import { Institution } from "./institution.entity";

@Index("PK_OverTheCounter", ["overTheCounterId"], { unique: true })
@Entity("OverTheCounter", { schema: "dbo", database: "TraxionPayCoreDB" })
export class OverTheCounter {
  @PrimaryGeneratedColumn({ type: "int", name: "OverTheCounterID" })
  overTheCounterId: number;

  @Column("int", { name: "Status", nullable: true, default: () => "(1)" })
  status: number | null;

  @Column("varchar", { name: "OTCLogo", nullable: true, length: 300 })
  otcLogo: string | null;

  @OneToMany(
    () => OtcInstruction,
    (otcInstruction) => otcInstruction.overTheCounter
  )
  otcInstructions: OtcInstruction[];

  @ManyToOne(() => Institution, (institution) => institution.overTheCounters)
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;
}
