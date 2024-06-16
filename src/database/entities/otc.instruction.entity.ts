import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { OverTheCounter } from "./over.the.counter.entity";

@Index("PK_OTCInstruction", ["id"], { unique: true })
@Entity("OTCInstruction", { schema: "dbo" })
export class OtcInstruction {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Instruction", nullable: true, length: 255 })
  instruction: string | null;

  @Column("int", { name: "SequenceOrder", nullable: true })
  sequenceOrder: number | null;

  @Column("varchar", { name: "InstructionLogo", nullable: true, length: 255 })
  instructionLogo: string | null;

  @ManyToOne(
    () => OverTheCounter,
    (overTheCounter) => overTheCounter.otcInstructions
  )
  @JoinColumn([{ name: "OverTheCounterID", referencedColumnName: "id" }])
  overTheCounter: OverTheCounter;

  @Column("bigint", { name: "OverTheCounterID", nullable: true })
  overTheCounterId: number | null;
}
