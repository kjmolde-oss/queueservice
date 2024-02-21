import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("PK_PersonReferral", ["id"], { unique: true })
@Entity("PersonReferral", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonReferral {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("varchar", { name: "ReferralCode", length: 250 })
  referralCode: string;

  @Column("int", { name: "IsActive", nullable: true })
  isActive: number | null;

  @Column("datetime", {
    name: "DateTimeCreated",
    nullable: true,
    default: () => "getdate()",
  })
  dateTimeCreated: Date | null;

  @Column("varchar", { name: "Type", nullable: true, length: 250 })
  type: string | null;

  @ManyToOne(() => Person, (person) => person.personReferrals)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;
}
