import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("EloadProviderPrefixes_pkey", ["id"], { unique: true })
@Entity("EloadProviderPrefixes", { schema: "public" })
export class EloadProviderPrefixes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character", {
    name: "MobileNumberPrefix",
    nullable: true,
    length: 5,
  })
  mobileNumberPrefix: string | null;

  @Column("bigint", { name: "EloadProviderID", nullable: true })
  eloadProviderId: string | null;
}
