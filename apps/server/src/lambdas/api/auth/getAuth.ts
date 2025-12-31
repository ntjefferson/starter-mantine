import { apiWrapper } from "src/utils/http/apiWrapper";
import { db } from "src/database/createDbConnection";
import type { GetAuthResponse } from "@/shared/types/api/auth/getAuth";
import { generateUsername } from "unique-username-generator";
import { BadRequestError } from "src/utils/http/errors/BadRequestError";

export const handler = apiWrapper(
  async ({ authorizer }): Promise<GetAuthResponse> => {
    const { uid, email } = authorizer;

    let user = await db
      .selectFrom("user")
      .select(["user.id", "user.username", "user.deleteScheduled"])
      .where("fbId", "=", uid)
      .executeTakeFirst();

    if (user == null) {
      const tmpDisplay = generateUsername("_", 2, 14);
      user = await db
        .insertInto("user")
        .values({
          fbId: uid,
          email,
          username: tmpDisplay,
          createdBy: email,
        })
        .returningAll()
        .executeTakeFirst();
    } else {
      if (user.deleteScheduled != null) {
        await db
          .updateTable("user")
          .set({
            deleteScheduled: null,
          })
          .where("fbId", "=", uid)
          .where("id", "=", user.id)
          .execute();
      }
    }

    if (user == null) {
      throw new BadRequestError("User not found.");
    }

    return {
      id: user.id,
      username: user.username,
    };
  },
);
