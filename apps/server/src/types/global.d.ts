declare global {
  namespace NodeJS {
    interface ProcessEnv {
      ENVIRONMENT: 'prod' | 'staging' | 'dev'
    }
  }
}

export {};
