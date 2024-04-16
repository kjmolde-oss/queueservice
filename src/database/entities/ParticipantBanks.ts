import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ParticipantBanks_pkey", ["id"], { unique: true })
@Entity("ParticipantBanks", { schema: "public" })
export class ParticipantBanks {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("bigint", { name: "BankTypesID", nullable: true })
  bankTypesId: string | null;
}
