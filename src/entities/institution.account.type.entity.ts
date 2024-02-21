import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { LinkedAccountCategory } from "./linked.account.category.entity";

@Index("PK_InstitutionAccountType", ["institutionAccountTypeId"], {
  unique: true,
})
@Entity("InstitutionAccountType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class InstitutionAccountType {
  @PrimaryGeneratedColumn({ type: "int", name: "InstitutionAccountTypeID" })
  institutionAccountTypeId: number;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @ManyToOne(
    () => LinkedAccountCategory,
    (linkedAccountCategory) => linkedAccountCategory.institutionAccountTypes
  )
  @JoinColumn([
    { name: "AccountCategoryID", referencedColumnName: "accountCategoryId" },
  ])
  accountCategory: LinkedAccountCategory;
}
