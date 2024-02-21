import { Column, Entity } from "typeorm";

@Entity("Biller_Dev", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BillerDev {
  @Column("nvarchar", { name: "InstitutionName", length: 100 })
  institutionName: string;

  @Column("smallint", { name: "InstitutionID" })
  institutionId: number;

  @Column("smallint", { name: "BillerID" })
  billerId: number;

  @Column("tinyint", { name: "BillerCategoryID" })
  billerCategoryId: number;
}
