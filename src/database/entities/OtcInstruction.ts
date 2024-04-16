import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("OTCInstruction_pkey", ["id"], { unique: true })
@Entity("OTCInstruction", { schema: "public" })
export class OtcInstruction {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("integer", { name: "OverTheCounterID", nullable: true })
  overTheCounterId: number | null;

  @Column("character varying", {
    name: "Instruction",
    nullable: true,
    length: 255,
  })
  instruction: string | null;

  @Column("integer", { name: "SequenceOrder", nullable: true })
  sequenceOrder: number | null;

  @Column("character varying", {
    name: "InstructionLo",
    nullable: true,
    length: 255,
  })
  instructionLo: string | null;
}
