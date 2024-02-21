import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BankTypes } from "./bank.types.entity";
import { ParticipantBankTypes } from "./participant.bank.types.entity";

@Index("PK_ParticipantBanks", ["participantBanksId"], { unique: true })
@Entity("ParticipantBanks", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ParticipantBanks {
  @PrimaryGeneratedColumn({ type: "int", name: "ParticipantBanksID" })
  participantBanksId: number;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("int", { name: "IsActive", nullable: true })
  isActive: number | null;

  @ManyToOne(() => BankTypes, (bankTypes) => bankTypes.participantBanks)
  @JoinColumn([{ name: "BankTypesID", referencedColumnName: "bankTypesId" }])
  bankTypes: BankTypes;

  @OneToMany(
    () => ParticipantBankTypes,
    (participantBankTypes) => participantBankTypes.participantBanks
  )
  participantBankTypes: ParticipantBankTypes[];
}
