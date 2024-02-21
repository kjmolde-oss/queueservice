import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity("Navigation", { schema: "dbo", database: "TraxionPersonDB" })
export class Navigation {  
  @PrimaryColumn("int", { name: "MenuItemCode" })
  menuItemCode: number;

  @Column("varchar", { name: "MenuName", nullable: true, length: 50 })
  menuName: string | null;

  @Column("varchar", { name: "MenuIcon", nullable: true, length: 50 })
  menuIcon: string | null;

  @Column("varchar", { name: "URL", nullable: true, length: 255 })
  url: string | null;

  @Column("int", { name: "MenuGroup", nullable: true })
  menuGroup: number | null;

  @Column("int", { name: "AllowHeadOfficeProcessingMaker", nullable: true })
  allowHeadOfficeProcessingMaker: number | null;

  @Column("int", { name: "AllowHeadOfficeProcessingChecker", nullable: true })
  allowHeadOfficeProcessingChecker: number | null;

  @Column("int", { name: "AllowHeadOfficeProcessingManager", nullable: true })
  allowHeadOfficeProcessingManager: number | null;

  @Column("int", { name: "AllowGeneralSetupMaker", nullable: true })
  allowGeneralSetupMaker: number | null;

  @Column("int", { name: "AllowGeneralSetupChecker", nullable: true })
  allowGeneralSetupChecker: number | null;

  @Column("int", { name: "AllowUserAdminMaker", nullable: true })
  allowUserAdminMaker: number | null;

  @Column("int", { name: "AllowUserAdminChecker", nullable: true })
  allowUserAdminChecker: number | null;

  @Column("int", { name: "AllowAccountingMaker", nullable: true })
  allowAccountingMaker: number | null;

  @Column("int", { name: "AllowAccountingChecker", nullable: true })
  allowAccountingChecker: number | null;

  @Column("int", { name: "AllowBranchManager", nullable: true })
  allowBranchManager: number | null;

  @Column("int", { name: "AllowCustomerCare", nullable: true })
  allowCustomerCare: number | null;

  @Column("int", { name: "AllowHumanResources", nullable: true })
  allowHumanResources: number | null;

  @Column("int", { name: "AllowAuditor", nullable: true })
  allowAuditor: number | null;

  @Column("int", { name: "AllowMarketing", nullable: true })
  allowMarketing: number | null;

  @Column("int", { name: "AllowThirdPartyView", nullable: true })
  allowThirdPartyView: number | null;

  @Column("int", { name: "Active", nullable: true })
  active: number | null;
}
