import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ParticipantBankTypes } from "./participant.bank.types.entity";
import { Institution } from "./institution.entity";

@Index("PK_ParticipantBanks", ["id"], { unique: true })
@Entity("ParticipantBanks", { schema: "dbo" })
export class ParticipantBanks {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @ManyToOne(() => Institution, (institution) => institution.participantBanks)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(
    () => ParticipantBankTypes,
    (participantBankTypes) => participantBankTypes.participantBanks
  )
  @JoinColumn([{ name: "ParticipantBankTypesID", referencedColumnName: "id" }])
  participantBankTypes2: ParticipantBankTypes;

  @Column("bigint", { name: "ParticipantBankTypesID", nullable: true })
  participantBankTypesId: number | null;

  @OneToMany(
    () => ParticipantBankTypes,
    (participantBankTypes) => participantBankTypes.participantBanks2
  )
  participantBankTypes: ParticipantBankTypes[];
}
