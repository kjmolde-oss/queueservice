import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("PK_PersonLinkedLoanAccount", ["id"], { unique: true })
@Entity("PersonLinkedLoanAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PersonLinkedLoanAccount {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 200 })
  accountNumber: string | null;

  @Column("int", { name: "AccountTypeID", nullable: true })
  accountTypeId: number | null;

  @Column("varchar", { name: "ProductType", nullable: true, length: 255 })
  productType: string | null;

  @Column("money", { name: "OutStandingBalance", nullable: true })
  outStandingBalance: number | null;

  @Column("money", { name: "TotalDueAmount", nullable: true })
  totalDueAmount: number | null;

  @Column("datetime", { name: "DateLastUpdated", nullable: true })
  dateLastUpdated: Date | null;

  @Column("varchar", {
    name: "AuthenticationToken",
    nullable: true,
    length: 128,
  })
  authenticationToken: string | null;

  @Column("int", { name: "IsActive", nullable: true })
  isActive: number | null;

  @ManyToOne(() => Person, (person) => person.personLinkedLoanAccounts)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;
}
