import { LoginDto, RegisterDto } from './auth.dto';
import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    register(body: RegisterDto): Promise<{
        id: number;
        name: string;
        email: string;
        createdAt: Date;
    }>;
    login(body: LoginDto): Promise<{
        user: {
            id: number;
            name: string;
            email: string;
            createdAt: Date;
        };
        token: string;
    }>;
}
