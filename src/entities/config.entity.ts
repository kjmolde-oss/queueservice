import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_config", ["id"], { unique: true })
@Entity("Config", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Config {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @Column("int", { name: "PersonCounter", nullable: true })
  personCounter: number | null;

  @Column("int", { name: "UserCounter", nullable: true })
  userCounter: number | null;

  @Column("int", { name: "MerchantCounter", nullable: true })
  merchantCounter: number | null;

  @Column("int", { name: "WalletCounter", nullable: true })
  walletCounter: number | null;

  @Column("int", { name: "TransactionCounter", nullable: true })
  transactionCounter: number | null;

  @Column("int", { name: "InstitutionCounter", nullable: true })
  institutionCounter: number | null;

  @Column("int", { name: "ITPCounter", nullable: true })
  itpCounter: number | null;

  @Column("int", { name: "ITPThirdPartyCounter", nullable: true })
  itpThirdPartyCounter: number | null;

  @Column("int", { name: "PSNCounter", nullable: true })
  psnCounter: number | null;

  @Column("int", { name: "PSNThirdPartyCounter", nullable: true })
  psnThirdPartyCounter: number | null;

  @Column("int", { name: "UNBCounter", nullable: true })
  unbCounter: number | null;

  @Column("int", { name: "UNBThirdPartyCounter", nullable: true })
  unbThirdPartyCounter: number | null;

  @Column("int", { name: "BYCCounter", nullable: true })
  bycCounter: number | null;

  @Column("int", { name: "BYCThirdPartyCounter", nullable: true })
  bycThirdPartyCounter: number | null;

  @Column("int", { name: "ECPCounter", nullable: true })
  ecpCounter: number | null;

  @Column("int", { name: "ECPThirdPartyCounter", nullable: true })
  ecpThirdPartyCounter: number | null;

  @Column("int", { name: "MTSCounter", nullable: true })
  mtsCounter: number | null;

  @Column("int", { name: "MTSThirdPartyCounter", nullable: true })
  mtsThirdPartyCounter: number | null;

  @Column("int", { name: "DGPCounter", nullable: true })
  dgpCounter: number | null;

  @Column("int", { name: "DGPThirdPartyCounter", nullable: true })
  dgpThirdPartyCounter: number | null;

  @Column("int", { name: "DGLCounter", nullable: true })
  dglCounter: number | null;

  @Column("int", { name: "DGLThirdPartyCounter", nullable: true })
  dglThirdPartyCounter: number | null;

  @Column("int", { name: "PYMCounter", nullable: true })
  pymCounter: number | null;

  @Column("int", { name: "PYMThirdPartyCounter", nullable: true })
  pymThirdPartyCounter: number | null;

  @Column("int", { name: "DRTCounter", nullable: true })
  drtCounter: number | null;

  @Column("int", { name: "DRTThirdPartyCounter", nullable: true })
  drtThirdPartyCounter: number | null;

  @Column("int", { name: "CBThirdPartyCounter", nullable: true })
  cbThirdPartyCounter: number | null;

  @Column("int", { name: "CBCounter", nullable: true })
  cbCounter: number | null;

  @Column("int", { name: "LinkedAccountTransferCounter", nullable: true })
  linkedAccountTransferCounter: number | null;

  @Column("int", { name: "ATMPCounter", nullable: true })
  atmpCounter: number | null;

  @Column("int", { name: "ATMPThirdPartyCounter", nullable: true })
  atmpThirdPartyCounter: number | null;

  @Column("int", {
    name: "PaymeLinkCounter",
    nullable: true,
    default: () => "(0)",
  })
  paymeLinkCounter: number | null;
}
