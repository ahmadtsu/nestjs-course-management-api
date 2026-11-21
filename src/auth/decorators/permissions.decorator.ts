import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permessions';

export const Permissions = (...permissions: string[]) =>
    SetMetadata(PERMISSIONS_KEY, permissions);