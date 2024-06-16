import {
  Entity,
  Index,
  JoinColumn,
  Column,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ParticipantBanks } from "./participant.banks.entity";
import { ParticipantCategory } from "./participant.category.entity";
import { SenderReceiverType } from "./sender.receiver.type.entity";

@Index("PK_ParticipantBankTypes", ["id"], { unique: true })
@Entity("ParticipantBankTypes", { schema: "dbo" })
export class ParticipantBankTypes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @OneToMany(
    () => ParticipantBanks,
    (participantBanks) => participantBanks.participantBankTypes2
  )
  participantBanks: ParticipantBanks[];

  @ManyToOne(
    () => ParticipantBanks,
    (participantBanks) => participantBanks.participantBankTypes
  )
  @JoinColumn([{ name: "ParticipantBanksID", referencedColumnName: "id" }])
  participantBanks2: ParticipantBanks;

  @Column("bigint", { name: "ParticipantBanksID", nullable: true })
  participantBanksId: number | null;

  @ManyToOne(
    () => ParticipantCategory,
    (participantCategory) => participantCategory.participantBankTypes
  )
  @JoinColumn([{ name: "ParticipantCategoryID", referencedColumnName: "id" }])
  participantCategory: ParticipantCategory;

  @Column("bigint", { name: "ParticipantCategoryID", nullable: true })
  participantCategoryId: number | null;

  @ManyToOne(
    () => SenderReceiverType,
    (senderReceiverType) => senderReceiverType.participantBankTypes
  )
  @JoinColumn([{ name: "SenderReceiverTypeID", referencedColumnName: "id" }])
  senderReceiverType: SenderReceiverType;

  @Column("bigint", { name: "SenderReceiverTypeID", nullable: true })
  senderReceiverTypeId: number | null;
}
