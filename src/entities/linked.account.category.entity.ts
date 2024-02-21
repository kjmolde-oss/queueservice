import { Column, Entity, Index, OneToMany } from "typeorm";
import { InstitutionAccountType } from "./institution.account.type.entity";

@Index("PK_LinkedAccountCategory", ["accountCategoryId"], { unique: true })
@Entity("LinkedAccountCategory", { schema: "dbo", database: "TraxionPayCoreDB" })
export class LinkedAccountCategory {
  @Column("int", { primary: true, name: "AccountCategoryID" })
  accountCategoryId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("varchar", { name: "AccountCode", nullable: true, length: 255 })
  accountCode: string | null;

  @OneToMany(
    () => InstitutionAccountType,
    (institutionAccountType) => institutionAccountType.accountCategory
  )
  institutionAccountTypes: InstitutionAccountType[];
}
