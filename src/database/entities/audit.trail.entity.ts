import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { Person } from './person.entity';
import { Application } from './application.entity';
@Index('PK_AuditTrail', ['id'], { unique: true })
@Entity('AuditTrail', {
  schema: 'dbo',
})
export class AuditTrail {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'ID' })
  id: number;

  @Column('varchar', { name: 'EntityName', nullable: true, length: 100 })
  entityName: string | null;

  @Column('varchar', { name: 'EventName', nullable: false, length: 100 })
  eventName: string | null;

  @Column('nvarchar', { name: 'ReferenceID', nullable: false })
  referenceId: number | string | null;

  @Column('varchar', { name: 'SearchValues', nullable: false })
  searchValues: string | null;

  @Column('nvarchar', { name: 'CurrentDetails', nullable: true, length: 4000 })
  currentDetails: string | null;

  @Column('nvarchar', { name: 'NewDetails', nullable: true, length: 4000 })
  newDetails: string | null;

  @Column('int', { name: 'ApprovalStatus', nullable: true })
  approvalStatus: number | null;

  @Column('varchar', { name: 'CreatedBy', nullable: true, length: 128 })
  createdBy: string | null;

  @Column('datetime', {
    name: 'CreatedAt',
    nullable: true,
    default: () => 'getdate()',
  })
  createdAt: Date | null;

  @Column('varchar', { name: 'UpdatedBy', nullable: true, length: 128 })
  updatedBy: string | null;

  @Column('datetime', {
    name: 'UpdatedAt',
    nullable: true,
    default: () => 'getdate()',
  })
  updatedAt: Date | null;

  @ManyToOne(() => Person, (person) => person.auditTrails)
  @JoinColumn({ name: 'ReferenceID', referencedColumnName: 'personCode' })
  person: Person;

  
  @ManyToOne(() => Application, (application) => application.auditTrails)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationID: number | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 128 })
  remarks: string | null;
}
