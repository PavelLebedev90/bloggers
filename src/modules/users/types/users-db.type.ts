export type UserModelType = {
  login: string;
  email: string;
};

export type UserEmailConfirmation = {
  emailConfirmationCode: string | null;
  emailConfirmationExpirationDate: Date | null;
  emailConfirmationIsConfirmed: boolean;
};

export type UserDBModel = UserModelType &
  UserEmailConfirmation & {
    createdAt: Date;
    passwordHash: string;
  };
