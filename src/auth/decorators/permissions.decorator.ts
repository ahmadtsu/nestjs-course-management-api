import { SetMetadata } from '@nestjs/common';

export const PERMESSIONS_KEY = 'permessions';

export const Permessions = (...permissions: string[]) =>
    SetMetadata(PERMESSIONS_KEY, permissions);