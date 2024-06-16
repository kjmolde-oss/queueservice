import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ParticipantBankTypes } from "./participant.bank.types.entity";

@Index("PK_SenderReceiverType", ["id"], { unique: true })
@Entity("SenderReceiverType", { schema: "dbo" })
export class SenderReceiverType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 120 })
  description: string | null;

  @OneToMany(
    () => ParticipantBankTypes,
    (participantBankTypes) => participantBankTypes.senderReceiverType
  )
  participantBankTypes: ParticipantBankTypes[];
}
