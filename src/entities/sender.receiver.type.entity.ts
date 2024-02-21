import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ParticipantBankTypes } from "./participant.bank.types.entity";

@Index("PK_SenderReceiverType", ["senderReceiverTypeId"], { unique: true })
@Entity("SenderReceiverType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class SenderReceiverType {
  @PrimaryGeneratedColumn({ type: "int", name: "SenderReceiverTypeID" })
  senderReceiverTypeId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 120 })
  description: string | null;

  @OneToMany(
    () => ParticipantBankTypes,
    (participantBankTypes) => participantBankTypes.senderReceiverType
  )
  participantBankTypes: ParticipantBankTypes[];
}
