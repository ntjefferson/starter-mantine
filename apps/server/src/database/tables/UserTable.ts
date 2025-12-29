import { type Generated } from 'kysely';
import { type UserTableType } from '@/shared/types/db/user';

export interface UserTable
  extends Omit<
    UserTableType,
    'id' | 'createdAt' | 'settings' | 'connections' | 'isUserVerified' | 'stripePayoutsEnabled' | 'isSetup'
  > {
  id: Generated<string>
  createdAt: Generated<Date>
  settings: Generated<Record<string, unknown>>
  connections: Generated<Record<string, unknown>>
  isUserVerified: Generated<boolean>
  isSetup: Generated<boolean>
  stripePayoutsEnabled: Generated<boolean>
}
