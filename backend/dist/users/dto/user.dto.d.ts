import { UserRole } from '../user.entity';
export declare class CreateUserDto {
    name: string;
    role: UserRole;
}
export declare class UpdateUserDto {
    name?: string;
    role?: UserRole;
}
