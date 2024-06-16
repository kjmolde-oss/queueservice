import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ParticipantBankTypes } from "./participant.bank.types.entity";

@Index("PK_ParticipantCategory", ["id"], { unique: true })
@Entity("ParticipantCategory", { schema: "dbo" })
export class ParticipantCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => ParticipantBankTypes,
    (participantBankTypes) => participantBankTypes.participantCategory
  )
  participantBankTypes: ParticipantBankTypes[];
}
