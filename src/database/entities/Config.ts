import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Config_pkey", ["id"], { unique: true })
@Entity("Config", { schema: "public" })
export class Config {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("integer", { name: "PersonCounter", nullable: true })
  personCounter: number | null;

  @Column("integer", { name: "UserCounter", nullable: true })
  userCounter: number | null;

  @Column("integer", { name: "MerchantCounter", nullable: true })
  merchantCounter: number | null;

  @Column("integer", { name: "WalletCounter", nullable: true })
  walletCounter: number | null;

  @Column("integer", { name: "TransactionCounter", nullable: true })
  transactionCounter: number | null;

  @Column("integer", { name: "InstitutionCounter", nullable: true })
  institutionCounter: number | null;

  @Column("integer", { name: "ITPCounter", nullable: true })
  itpCounter: number | null;

  @Column("integer", { name: "ITPThirdPartyCounter", nullable: true })
  itpThirdPartyCounter: number | null;

  @Column("integer", { name: "PSNCounter", nullable: true })
  psnCounter: number | null;

  @Column("integer", { name: "PSNThirdPartyCounter", nullable: true })
  psnThirdPartyCounter: number | null;

  @Column("integer", { name: "UNBCounter", nullable: true })
  unbCounter: number | null;

  @Column("integer", { name: "UNBThirdPartyCounter", nullable: true })
  unbThirdPartyCounter: number | null;

  @Column("integer", { name: "BYCCounter", nullable: true })
  bycCounter: number | null;

  @Column("integer", { name: "BYCThirdPartyCounter", nullable: true })
  bycThirdPartyCounter: number | null;

  @Column("integer", { name: "ECPCounter", nullable: true })
  ecpCounter: number | null;

  @Column("integer", { name: "ECPThirdPartyCounter", nullable: true })
  ecpThirdPartyCounter: number | null;

  @Column("integer", { name: "MTSCounter", nullable: true })
  mtsCounter: number | null;

  @Column("integer", { name: "MTSThirdPartyCounter", nullable: true })
  mtsThirdPartyCounter: number | null;

  @Column("integer", { name: "DGPCounter", nullable: true })
  dgpCounter: number | null;

  @Column("integer", { name: "DGPThirdPartyCounter", nullable: true })
  dgpThirdPartyCounter: number | null;

  @Column("integer", { name: "DGLCounter", nullable: true })
  dglCounter: number | null;

  @Column("integer", { name: "DGLThirdPartyCounter", nullable: true })
  dglThirdPartyCounter: number | null;

  @Column("integer", { name: "PYMCounter", nullable: true })
  pymCounter: number | null;

  @Column("integer", { name: "PYMThirdPartyCounter", nullable: true })
  pymThirdPartyCounter: number | null;

  @Column("integer", { name: "DRTCounter", nullable: true })
  drtCounter: number | null;

  @Column("integer", { name: "DRTThirdPartyCounter", nullable: true })
  drtThirdPartyCounter: number | null;

  @Column("integer", { name: "CBThirdPartyCounter", nullable: true })
  cbThirdPartyCounter: number | null;

  @Column("integer", { name: "CBCounter", nullable: true })
  cbCounter: number | null;

  @Column("integer", { name: "LinkedAccountTransferCounter", nullable: true })
  linkedAccountTransferCounter: number | null;

  @Column("integer", { name: "ATMPCounter", nullable: true })
  atmpCounter: number | null;

  @Column("integer", { name: "ATMPThirdPartyCounter", nullable: true })
  atmpThirdPartyCounter: number | null;

  @Column("integer", { name: "PaymeLinkCounter", nullable: true })
  paymeLinkCounter: number | null;
}
