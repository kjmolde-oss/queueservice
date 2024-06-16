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
@Entity("PersonReferral", { schema: "dbo" })
export class PersonReferral {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "ReferralCode", nullable: true, length: 255 })
  referralCode: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("varchar", { name: "Type", nullable: true, length: 255 })
  type: string | null;

  @ManyToOne(() => Person, (person) => person.personReferrals)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;
}
