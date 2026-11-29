export interface JwtPayload {
    sub: string;
    sessionId: string;
    user?: {
        id: string;
        email: string;
        roleId: string;
        role: string;
        institutionId: string | null;
        accountStatus: string;
        emailVerified: boolean;
    };
}
