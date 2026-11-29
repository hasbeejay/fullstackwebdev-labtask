import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './auth.dto';
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    register(body: RegisterDto): {
        id: number;
        name: string;
        email: string;
        createdAt: string;
    };
    login(body: LoginDto): {
        user: {
            id: number;
            name: string;
            email: string;
            createdAt: string;
        };
        token: string;
    };
}
