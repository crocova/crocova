import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common"

@Injectable()
export class SuperadminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest()
    const user = request.user

    if (!user) {
      throw new ForbiddenException("Authentication required")
    }

    if (user.role !== "SUPERADMIN") {
      throw new ForbiddenException("Superadmin access required")
    }

    return true
  }
}
