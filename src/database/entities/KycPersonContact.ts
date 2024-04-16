import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("KYCPersonContact_pkey", ["id"], { unique: true })
@Entity("KYCPersonContact", { schema: "public" })
export class KycPersonContact {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "KYCPersonID", nullable: true })
  kycPersonId: string | null;

  @Column("bigint", { name: "ContactOptionID", nullable: true })
  contactOptionId: string | null;

  @Column("character varying", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("boolean", { name: "IsPrimary", nullable: true })
  isPrimary: boolean | null;
}
