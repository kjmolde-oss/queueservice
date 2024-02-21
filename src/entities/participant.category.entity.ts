import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ParticipantBankTypes } from "./participant.bank.types.entity";

@Index("PK_ParticipantType", ["participantCategoryId"], { unique: true })
@Entity("ParticipantCategory", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ParticipantCategory {
  @PrimaryGeneratedColumn({ type: "int", name: "ParticipantCategoryID" })
  participantCategoryId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 120 })
  description: string | null;

  @OneToMany(
    () => ParticipantBankTypes,
    (participantBankTypes) => participantBankTypes.participantCategory
  )
  participantBankTypes: ParticipantBankTypes[];
}
