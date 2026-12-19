import { Repository } from 'typeorm';
import { LoginDto, RegisterDto } from './auth.dto';
import { User } from './user.entity';
export declare class AuthService {
    private readonly users;
    constructor(users: Repository<User>);
    register(input: RegisterDto): Promise<{
        id: number;
        name: string;
        email: string;
        createdAt: Date;
    }>;
    login(input: LoginDto): Promise<{
        user: {
            id: number;
            name: string;
            email: string;
            createdAt: Date;
        };
        token: string;
    }>;
    private publicUser;
}
