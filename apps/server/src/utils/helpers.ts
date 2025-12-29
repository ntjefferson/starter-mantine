import { ENVIRONMENT } from 'src/config/constants';

/**
 * Simple function to set dev constants easier.
 *
 * @param stagingAndProductionValue sets the value if environment is staging/production
 * @param devValue sets the value if environment is dev
 */
export const setConstantValue = <T, A extends string>(
  stagingAndProductionValue: T = '' as T,
  devValue: A = '' as A
): T | A => {
  if (devValue === '') {
    return stagingAndProductionValue;
  }

  if (ENVIRONMENT === 'dev' || stagingAndProductionValue == null) {
    return devValue;
  }

  return stagingAndProductionValue;
};
