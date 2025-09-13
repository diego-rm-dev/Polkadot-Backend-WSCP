import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'user';
  createdAt: Date;
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  password: string;
  role?: 'admin' | 'user';
}

@Injectable()
export class AuthService {
  private users: User[] = [
    {
      id: '1',
      username: 'admin',
      password: '$2b$12$tlqB6iLOHb1zVDnJW.Ra5OZQo03UDyy.6aYlW8oQWmbpp9pzHfguu', // 'admin123'
      role: 'admin',
      createdAt: new Date(),
    },
  ];

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = this.users.find(u => u.username === username);
    if (user) {
      try {
        const isValid = await bcrypt.compare(password, user.password);
        if (isValid) {
          const { password: _, ...result } = user;
          return result;
        }
      } catch (error) {
        console.error('Error comparing passwords:', error);
      }
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.username, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = { username: user.username, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = this.users.find(u => u.username === registerDto.username);
    if (existingUser) {
      throw new UnauthorizedException('El usuario ya existe');
    }

    try {
      const saltRounds = parseInt(this.configService.get('BCRYPT_ROUNDS', '12'));
      const hashedPassword = await bcrypt.hash(registerDto.password, saltRounds);

      const newUser: User = {
        id: (this.users.length + 1).toString(),
        username: registerDto.username,
        password: hashedPassword,
        role: registerDto.role || 'user',
        createdAt: new Date(),
      };

      this.users.push(newUser);

      const { password: _, ...result } = newUser;
      return result;
    } catch (error) {
      console.error('Error hashing password:', error);
      throw new Error('Error creando usuario');
    }
  }

  async getProfile(userId: string) {
    const user = this.users.find(u => u.id === userId);
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const { password: _, ...result } = user;
    return result;
  }

  async getAllUsers() {
    return this.users.map(user => {
      const { password: _, ...result } = user;
      return result;
    });
  }
}
