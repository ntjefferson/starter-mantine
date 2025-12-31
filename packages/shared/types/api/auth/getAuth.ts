import { UserTableType } from "../../db/user";

export type GetAuthResponse = {
  id: UserTableType['id'];
  username: UserTableType['username'];
}
