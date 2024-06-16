import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("PK_QRPHReferenceLabel", ["id"], { unique: true })
@Entity("QRPHReferenceLabel", { schema: "dbo" })
export class QrphReferenceLabel {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "ReferenceLabel", nullable: true, length: 255 })
  referenceLabel: string | null;

  @Column("int", { name: "GenerationProcess", nullable: true })
  generationProcess: number | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @ManyToOne(() => Person, (person) => person.qrphReferenceLabels)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;
}
