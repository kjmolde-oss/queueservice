import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ParticipantBanks } from "./participant.banks.entity";

@Index("PK_BankTypes", ["bankTypesId"], { unique: true })
@Entity("BankTypes", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BankTypes {
  @PrimaryGeneratedColumn({ type: "int", name: "BankTypesID" })
  bankTypesId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 120 })
  description: string | null;

  @OneToMany(
    () => ParticipantBanks,
    (participantBanks) => participantBanks.bankTypes
  )
  participantBanks: ParticipantBanks[];
}
