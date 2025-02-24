import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { Application } from "./application.entity";

@Index("PK_QRPHReferenceLabel", ["id"], { unique: true })
@Entity("QRPHReferenceLabel", { schema: "dbo" })
export class QrphReferenceLabel {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "ReferenceLabel", nullable: true, length: 255 })
  referenceLabel: string | null;

  @Column("int", { name: "GenerationProcess", nullable: true })
  generationProcess: number | null;

  @Column("int", { name: "Mode", nullable: true })
  mode: number | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("varchar", { name: "AggregatorReferenceNumber", nullable: true, length: 150 })
  aggregatorReferenceNumber: string | null;

  @ManyToOne(() => Person, (person) => person.qrphReferenceLabels)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(() => Application, (application) => application.transactionHeaders)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;
  
  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("bit", { name: "IsExpired", nullable: true })
  isExpired: boolean | null;
}
