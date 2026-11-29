"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
let AuthService = class AuthService {
    constructor() {
        this.users = [];
    }
    register(input) {
        const email = input.email.toLowerCase();
        if (this.users.some((user) => user.email === email))
            throw new common_1.ConflictException('Email is already registered');
        const user = { id: Date.now(), name: input.name.trim(), email, password: input.password, createdAt: new Date().toISOString() };
        this.users.push(user);
        return this.publicUser(user);
    }
    login(input) {
        const user = this.users.find((entry) => entry.email === input.email.toLowerCase() && entry.password === input.password);
        if (!user)
            throw new common_1.UnauthorizedException('Invalid email or password');
        return { user: this.publicUser(user), token: `demo-${user.id}` };
    }
    publicUser({ password: _password, ...user }) {
        return user;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)()
], AuthService);
//# sourceMappingURL=auth.service.js.map