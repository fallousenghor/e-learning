export declare function hashPassword(password: string): Promise<string>;
export declare function comparePassword(password: string, hash: string): Promise<boolean>;
export declare function generateCertificateNumber(): string;
export declare function generateVerificationToken(): string;
export declare function paginate<T>(items: T[], page: number, limit: number, total: number): {
    data: T[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
};
