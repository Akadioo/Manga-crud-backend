import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppTokenGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {

    if (process.env.NODE_ENV !== 'production') {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    const openPaths = ['/api/health'];
    if (openPaths.some((path) => request.url.startsWith(path))) {
      return true;
    }


    const authHeader = request.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Formato de token inválido');
    }

    const token = authHeader.replace('Bearer ', '').trim();
    const expectedToken = this.configService.get<string>('APP_TOKEN');

    if (token !== expectedToken) {
      throw new UnauthorizedException('Token inválido');
    }

    return true;
  }
}
