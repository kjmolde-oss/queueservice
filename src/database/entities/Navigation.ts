import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Navigation_pkey", ["id"], { unique: true })
@Entity("Navigation", { schema: "public" })
export class Navigation {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "MenuItemCode", length: 50 })
  menuItemCode: string;

  @Column("character varying", { name: "MenuName", nullable: true, length: 50 })
  menuName: string | null;

  @Column("character varying", { name: "MenuIcon", nullable: true, length: 50 })
  menuIcon: string | null;

  @Column("character varying", { name: "URL", nullable: true, length: 255 })
  url: string | null;

  @Column("integer", { name: "MenuGroup", nullable: true })
  menuGroup: number | null;

  @Column("boolean", { name: "AllowHeadOfficeProcessingMaker", nullable: true })
  allowHeadOfficeProcessingMaker: boolean | null;

  @Column("boolean", {
    name: "AllowHeadOfficeProcessingChecker",
    nullable: true,
  })
  allowHeadOfficeProcessingChecker: boolean | null;

  @Column("boolean", {
    name: "AllowHeadOfficeProcessingManager",
    nullable: true,
  })
  allowHeadOfficeProcessingManager: boolean | null;

  @Column("boolean", { name: "AllowGeneralSetupMaker", nullable: true })
  allowGeneralSetupMaker: boolean | null;

  @Column("boolean", { name: "AllowGeneralSetupChecker", nullable: true })
  allowGeneralSetupChecker: boolean | null;

  @Column("boolean", { name: "AllowUserAdminMaker", nullable: true })
  allowUserAdminMaker: boolean | null;

  @Column("boolean", { name: "AllowUserAdminChecker", nullable: true })
  allowUserAdminChecker: boolean | null;

  @Column("boolean", { name: "AllowAccountingMaker", nullable: true })
  allowAccountingMaker: boolean | null;

  @Column("boolean", { name: "AllowAccountingChecker", nullable: true })
  allowAccountingChecker: boolean | null;

  @Column("boolean", { name: "AllowBranchManager", nullable: true })
  allowBranchManager: boolean | null;

  @Column("boolean", { name: "AllowCustomerCare", nullable: true })
  allowCustomerCare: boolean | null;

  @Column("boolean", { name: "AllowHumanResources", nullable: true })
  allowHumanResources: boolean | null;

  @Column("boolean", { name: "AllowAuditor", nullable: true })
  allowAuditor: boolean | null;

  @Column("boolean", { name: "AllowMarketing", nullable: true })
  allowMarketing: boolean | null;

  @Column("boolean", { name: "AllowThirdPartyView", nullable: true })
  allowThirdPartyView: boolean | null;

  @Column("boolean", { name: "Active", nullable: true })
  active: boolean | null;
}
