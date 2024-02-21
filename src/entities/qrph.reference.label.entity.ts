import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("IX_ReferenceLabel", ["referenceLabel"], {})
@Index("PK_QRPHReferenceLabel", ["qrphReferenceLabelId"], { unique: true })
@Entity("QRPHReferenceLabel", { schema: "dbo", database: "TraxionPayCoreDB" })
export class QrphReferenceLabel {
  @PrimaryGeneratedColumn({ type: "bigint", name: "QRPHReferenceLabelID" })
  qrphReferenceLabelId: string;

  @Column("varchar", { name: "ReferenceLabel", nullable: true, length: 500 })
  referenceLabel: string | null;

  @Column("int", { name: "GenerationProcess", nullable: true })
  generationProcess: number | null;

  @Column("nvarchar", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @ManyToOne(() => Person, (person) => person.qrphReferenceLabels)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;
}
