import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ParticipantBankTypes_pkey", ["id"], { unique: true })
@Entity("ParticipantBankTypes", { schema: "public" })
export class ParticipantBankTypes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ParticipantBanksID", nullable: true })
  participantBanksId: string | null;

  @Column("bigint", { name: "ParticipantCategoryID", nullable: true })
  participantCategoryId: string | null;

  @Column("bigint", { name: "SenderReceiverTypeID", nullable: true })
  senderReceiverTypeId: string | null;
}
