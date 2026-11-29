import { LoginDto, RegisterDto } from './auth.dto';
export declare class AuthService {
    private readonly users;
    register(input: RegisterDto): {
        id: number;
        name: string;
        email: string;
        createdAt: string;
    };
    login(input: LoginDto): {
        user: {
            id: number;
            name: string;
            email: string;
            createdAt: string;
        };
        token: string;
    };
    private publicUser;
}
