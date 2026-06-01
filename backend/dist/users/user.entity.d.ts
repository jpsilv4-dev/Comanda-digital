export declare enum UserRole {
    ADMIN = "ADMIN",
    GARCOM = "GARCOM",
    CAIXA = "CAIXA"
}
export declare class User {
    id: number;
    name: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
}
