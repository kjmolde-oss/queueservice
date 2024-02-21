import {
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { SenderReceiverType } from "./sender.receiver.type.entity";
import { ParticipantCategory } from "./participant.category.entity";
import { ParticipantBanks } from "./participant.banks.entity";

@Index("PK_ParticipantBankTypes", ["participantBankTypesId"], { unique: true })
@Entity("ParticipantBankTypes", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ParticipantBankTypes {
  @PrimaryGeneratedColumn({ type: "int", name: "ParticipantBankTypesID" })
  participantBankTypesId: number;

  @ManyToOne(
    () => SenderReceiverType,
    (senderReceiverType) => senderReceiverType.participantBankTypes
  )
  @JoinColumn([
    {
      name: "SenderReceiverTypeID",
      referencedColumnName: "senderReceiverTypeId",
    },
  ])
  senderReceiverType: SenderReceiverType;

  @ManyToOne(
    () => ParticipantCategory,
    (participantCategory) => participantCategory.participantBankTypes
  )
  @JoinColumn([
    {
      name: "ParticipantCategoryID",
      referencedColumnName: "participantCategoryId",
    },
  ])
  participantCategory: ParticipantCategory;

  @ManyToOne(
    () => ParticipantBanks,
    (participantBanks) => participantBanks.participantBankTypes
  )
  @JoinColumn([
    { name: "ParticipantBanksID", referencedColumnName: "participantBanksId" },
  ])
  participantBanks: ParticipantBanks;
}
