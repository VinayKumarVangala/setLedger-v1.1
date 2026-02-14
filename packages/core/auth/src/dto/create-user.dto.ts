import { MinLength, Matches, IsEmail } from 'class-validator';

export class CreateUserDto {
    @MinLength(3)
    @Matches(/^[a-zA-Z0-9]+$/, { message: 'Username must contain only letters and numbers' })
    username!: string;

    @MinLength(12)
    @Matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/, {
        message: 'Password must contain at least one special character',
    })
    password!: string;

    @IsEmail()
    email!: string;
}
