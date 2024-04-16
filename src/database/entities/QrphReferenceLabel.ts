import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("QRPHReferenceLabel_pkey", ["id"], { unique: true })
@Entity("QRPHReferenceLabel", { schema: "public" })
export class QrphReferenceLabel {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "ReferenceLabel",
    nullable: true,
    length: 255,
  })
  referenceLabel: string | null;

  @Column("integer", { name: "GenerationProcess", nullable: true })
  generationProcess: number | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;
}
