import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletUserBiller_pkey", ["id"], { unique: true })
@Entity("WalletUserBiller", { schema: "public" })
export class WalletUserBiller {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("bigint", { name: "BillerID", nullable: true })
  billerId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("time without time zone", {
    name: "DATETIMERecorded",
    nullable: true,
  })
  datetimeRecorded: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
