import { ForbiddenException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoginDto, RegisterDto } from './auth.dto';
import { User } from './user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async register(input: RegisterDto) {
    if (process.env.PUBLIC_DEMO === 'true') throw new ForbiddenException('Use demo login');
    const email = input.email.toLowerCase();
    const exists = await this.users.existsBy({ email });
    if (exists) throw new ConflictException('Email is already registered');

    const user = await this.users.save(
      this.users.create({
        name: input.name.trim(),
        email,
        password: input.password,
      }),
    );

    return this.publicUser(user);
  }

  async login(input: LoginDto) {
    const user = await this.users.findOneBy({
      email: input.email.toLowerCase(),
    });
    if (!user || user.password !== input.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return { user: this.publicUser(user), token: `demo-${user.id}` };
  }

  private publicUser({ password: _password, ...user }: User) {
    return user;
  }
}
