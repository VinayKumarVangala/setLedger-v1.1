import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';
import { IsAlphanumeric, IsEmail, Matches, MaxLength, MinLength } from 'class-validator';

@Entity('users')
@Index(['user_id'], { unique: true })
@Index(['org_id'])
@Index(['username', 'org_id'], { unique: true }) // Username unique within org
@Index(['email'], { unique: true })
export class UserEntity {
    @PrimaryGeneratedColumn('uuid')
    user_uuid!: string;

    @Column({ type: 'varchar', length: 32, unique: true })
    user_id!: string; // ORG-1a2b3c4d-U-000123

    @Column({ type: 'varchar', length: 16 })
    org_id!: string; // ORG-1a2b3c4d

    @Column({ type: 'int' })
    member_sequence!: number; // 123

    @Column({ type: 'varchar', length: 50 })
    @MinLength(3)
    @MaxLength(50)
    @IsAlphanumeric()
    username!: string;

    @Column({ type: 'varchar', length: 255, unique: true })
    @IsEmail()
    email!: string;

    @Column({ type: 'varchar', length: 255 })
    // Password validation should likely happen on DTO, but Entity can store the hash.
    // The prompt asked for: "Password: min 12 chars, require special chars"
    // Since this is password_hash, we don't validate length here, but in the service/DTO before hashing.
    password_hash!: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    totp_secret_encrypted!: string | null;

    @Column({ type: 'text', array: true, default: '{}' })
    backup_codes_encrypted!: string[];

    @Column({ type: 'boolean', default: true })
    is_active!: boolean;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;
}
