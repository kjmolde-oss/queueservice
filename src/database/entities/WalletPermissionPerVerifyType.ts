import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletPermissionPerVerifyType_pkey", ["id"], { unique: true })
@Entity("WalletPermissionPerVerifyType", { schema: "public" })
export class WalletPermissionPerVerifyType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "VerificationStatusID", nullable: true })
  verificationStatusId: string | null;

  @Column("bigint", { name: "WalletPermissionID", nullable: true })
  walletPermissionId: string | null;

  @Column("integer", { name: "Value", nullable: true })
  value: number | null;
}
