import { apiWrapper } from 'src/utils/http/apiWrapper';
import { db } from 'src/database/createDbConnection';
import { type GetAuthResponse } from '@/shared/data/auth/useGetAuth';
import { generateUsername } from 'unique-username-generator';
import { BadRequestError } from 'src/utils/http/errors/BadRequestError';

export const handler = apiWrapper(
  async ({ authorizer }): Promise<GetAuthResponse> => {
    const { uid, email } = authorizer;

    let user = await db
      .selectFrom('user')
      .select([
        'user.id',
        'user.username',
        'user.displayName',
        'user.profilePicture',
        'user.isRegistered',
        'user.isUserVerified',
        'user.deleteScheduled',
        'user.isSetup',
        'user.stripePayoutsEnabled'
      ])
      .where('fbId', '=', uid)
      .executeTakeFirst();

    if (user == null) {
      const tmpDisplay = generateUsername('_', 2, 14);
      user = await db
        .insertInto('user')
        .values({
          fbId: uid,
          email,
          username: tmpDisplay,
          displayName: tmpDisplay,
          isRegistered: false,
          isUserVerified: false,
          createdBy: email
        })
        .returningAll()
        .executeTakeFirst();

      await db.transaction().execute(async (trx) => {
        const questionCategory = await trx
          .insertInto('questionCategory')
          .values({
            name: 'General',
            userId: user!.id,
            isDefault: true,
            createdBy: email
          })
          .returning('id')
          .executeTakeFirstOrThrow();

        const questionCategoryVersion = await trx
          .insertInto('questionCategoryVersion')
          .values({
            questionCategoryId: questionCategory.id,
            description: 'Just ask a general question.',
            createdBy: email
          })
          .returning('id')
          .executeTakeFirstOrThrow();

        await trx
          .updateTable('questionCategory')
          .set({
            currentVersionId: questionCategoryVersion.id
          })
          .where('id', '=', questionCategory.id)
          .execute();
      });
    } else {
      if (user.deleteScheduled != null) {
        await db
          .updateTable('user')
          .set({
            deleteScheduled: null
          })
          .where('fbId', '=', uid)
          .where('id', '=', user.id)
          .execute();
      }
    }

    if (user == null) {
      throw new BadRequestError('User not found.');
    }

    if (!user.isSetup) {
      const questionQuery = db
        .selectFrom('question')
        .select((eb) => ['id'])
        .where('question.questionUserId', '=', user.id)
        .limit(1)
        .execute();

      const categoryQuery = db
        .selectFrom('questionCategory')
        .select((eb) => ['id'])
        .where('questionCategory.userId', '=', user.id)
        .limit(2)
        .execute();

      const [questionCount, categoryCount] = await Promise.all([
        questionQuery,
        categoryQuery
      ]);

      const isAskQuestion = questionCount.length > 0;
      const isCreateCategory = categoryCount.length > 1;
      const isConnectPayouts = user.stripePayoutsEnabled;

      if (isAskQuestion && isCreateCategory && isConnectPayouts) {
        await db
          .updateTable('user')
          .set({ isSetup: true })
          .where('id', '=', user.id)
          .execute();

        return {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          profilePicture: user.profilePicture,
          isRegistered: user.isRegistered,
          isUserVerified: user.isUserVerified,
          isSetup: user.isSetup
        };
      };

      return {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        profilePicture: user.profilePicture,
        isRegistered: user.isRegistered,
        isUserVerified: user.isUserVerified,
        isSetup: user.isSetup,
        setup: {
          isAskQuestion,
          isCreateCategory,
          isConnectPayouts
        }
      };
    }

    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      profilePicture: user.profilePicture,
      isRegistered: user.isRegistered,
      isUserVerified: user.isUserVerified,
      isSetup: user.isSetup
    };
  }
);
