import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { OverTheCounter } from "./over.the.counter.entity";

@Index("PK_OTCInstruction", ["otcInstructionId"], { unique: true })
@Entity("OTCInstruction", { schema: "dbo", database: "TraxionPayCoreDB" })
export class OtcInstruction {
  @PrimaryGeneratedColumn({ type: "int", name: "OTCInstructionID" })
  otcInstructionId: number;

  @Column("varchar", { name: "Instruction", nullable: true, length: 300 })
  instruction: string | null;

  @Column("int", { name: "SequenceOrder", nullable: true })
  sequenceOrder: number | null;

  @Column("varchar", { name: "InstructionLogo", nullable: true, length: 300 })
  instructionLogo: string | null;

  @ManyToOne(
    () => OverTheCounter,
    (overTheCounter) => overTheCounter.otcInstructions
  )
  @JoinColumn([
    { name: "OverTheCounterID", referencedColumnName: "overTheCounterId" },
  ])
  overTheCounter: OverTheCounter;
}
