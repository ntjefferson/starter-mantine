import { sql } from 'kysely';
import { db } from 'src/database/createDbConnection';

type QuestionsQueryInput = {
  includeAnswer?: boolean
  includePrivate?: boolean
};

export const questionsQuery = ({
  includeAnswer = false,
  includePrivate = false
}: QuestionsQueryInput) => {
  let baseQuery = db
    .selectFrom('question')
    .innerJoin(
      'questionCategoryVersion',
      'question.questionCategoryVersionId',
      'questionCategoryVersion.id'
    )
    .innerJoin(
      'questionCategory',
      'questionCategoryVersion.questionCategoryId',
      'questionCategory.id'
    )
    .leftJoin('user as questionUser', 'question.questionUserId', 'questionUser.id')
    .select((eb) => [
      'question.id as questionId',
      'question.questionUserId as questionUserId',
      eb
        .case()
        .when('question.isAnonymous', 'is', true)
        .then(sql<string>`'Anonymous User'`)
        .else(eb.ref('questionUser.displayName'))
        .end()
        .as('questionUserDisplayName'),
      eb
        .case()
        .when('question.isAnonymous', 'is', true)
        .then(sql<string>`'anonymous_user'`)
        .else(eb.ref('questionUser.username'))
        .end()
        .as('questionUserUsername'),
      eb
        .case()
        .when('question.isAnonymous', 'is', true)
        .then(sql<boolean>`false`)
        .else(eb.ref('questionUser.isUserVerified'))
        .end()
        .as('questionUserIsVerified'),
      eb
        .case()
        .when('question.isAnonymous', 'is', true)
        .then(sql<string>`null`)
        .else(eb.ref('questionUser.profilePicture'))
        .end()
        .as('questionUserProfilePicture'),
      eb
        .case()
        .when('question.isAnonymous', 'is', true)
        .then(sql<string>`null`)
        .else(
          sql<string>`substring(${eb.ref('questionUser.email')} from '@(.*)$')`
        )
        .end()
        .as('questionUserEmailDomain'),
      'question.createdAt as questionDate',
      'question.questionCode as questionPrivateCode',
      'question.questionText as questionText',
      'questionCategory.id as questionCategoryId',
      'questionCategory.name as questionCategory',
      'question.isAnonymous as questionIsAnonymous',
      'question.isPinned as questionIsPinned',
      'question.isPriority as questionIsPriority',
      'question.isPrivate as questionIsPrivate',
      'question.isUnread as questionIsUnread',
      'questionCategoryVersion.price as questionPrice'
    ])
    .$if(includeAnswer, (qb) => qb
      .leftJoin('user as answerUser', 'question.answerUserId', 'answerUser.id')
      .leftJoin('answer', 'question.id', 'answer.questionId')
      .select([
        'answer.id as answerId',
        'answer.answerText as answerText',
        'answer.dispute as answerDispute',
        'answer.isDisputed as answerIsDisputed',
        'answer.disputedAt as answerDisputedAt',
        'answer.isUnread as answerIsUnread',
        'answerUser.id as answerUserId',
        'answerUser.displayName as answerUserDisplayName',
        'answerUser.username as answerUserUsername',
        'answerUser.isUserVerified as answerUserIsVerified',
        'answerUser.profilePicture as answerUserProfilePicture',
        'answer.createdAt as answerDate'
      ]))
    .where('question.isValid', '=', true);

  if (!includePrivate) {
    baseQuery = baseQuery.where('question.isPrivate', '=', false);
  }

  return db.selectFrom(baseQuery.as('baseQuery'));
};
