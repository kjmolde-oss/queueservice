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
import { OtcInstruction } from "./otc.instruction.entity";

@Index("PK_OverTheCounter", ["id"], { unique: true })
@Entity("OverTheCounter", { schema: "dbo" })
export class OverTheCounter {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("varchar", { name: "OTCLogo", nullable: true, length: 255 })
  otcLogo: string | null;

  @OneToMany(
    () => OtcInstruction,
    (otcInstruction) => otcInstruction.overTheCounter
  )
  otcInstructions: OtcInstruction[];

  @ManyToOne(() => Institution, (institution) => institution.overTheCounters)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;
}
