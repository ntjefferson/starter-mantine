# bracket - server

## Creating a new project

### Create Google Workspace

Before starting a new project and creating all the necessary accounts, I need to create myself a Google workspace account.

This is straightforward - just make sure to downgrade from the "Business Plus" to "Starter" to save a lot of money.

### Create AWS Account

Create an AWS account with the workspace email and make sure to add MFA to the root user.

After setting up the MFA, go to "Budgets" and set up a budget for $50. This will send an email whenever it is close to exceeding the budget.

Note: Used this article to attach API Gateway to Namecheap DNS: https://medium.com/@sameera.godakanda/custom-domain-names-for-api-gw-e1deefe27ed

#### Setup VPN

**This step is only needed when the project is close to prod**. This involves creating an EC2 instance that runs OpenVPN that can be connected to for access to the DB.

Just follow this article here: https://towardsdatascience.com/how-to-create-a-free-vpn-server-on-aws-655ca3b3ff32


### Create Stripe Account

Stripe has built in "test mode", so we only need to create a single Stripe account for development and staging.

Once you have your test keys, go back to AWS and create three new parameters as secure strings in SSM.
```
/dev/stripe
/staging/stripe
/prod/stripe
```

Both "dev" and "staging" will use the "Test Mode" keys. Once stripe is ready for prod, the secret key will be for "prod".

The "Publishable key" for "Test Mode" is used on the client side as...

```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=blah
```

Now to set up the webhook keys, go to Webhook and create a webhook listening to...
- customer.subscription.created
- customer.subscription.deleted
- invoice.payment_succeeded
- invoice.payment_failed
- checkout.session.completed

Once a webhook has been created, go back to SSM and create secure strings.
```
/dev/stripe/webhook
/staging/stripe/webhook
/prod/stripe/webhook
```

Both "dev" and "staging" will use the "Test Mode" webhook keys. Once stripe is ready for prod, the secret key will be for "prod".

IMPORTANT - "staging" will use a different webhook key since they will have different endpoints. "Dev" will use a local listener, while "staging" will use a hosted endpoint (like "prod" does).

### Create Firebase Auth Accounts

Create two separate projects in Firebase...

```
{project} - dev
{project}
```

For each project, enable "Email/Password" and "Google" sign in. Enable more depending on the project.

Go into "Project Settings" and enable the project for Web App.

All the "firebaseConfig" information presented is for the client side, it will look something like this in the `.env.local` when creating the dev project.

```
NEXT_PUBLIC_FIREBASE_API_KEY=blah
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=blah
NEXT_PUBLIC_FIREBASE_PROJECT_ID=blah
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=blah
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=blah
NEXT_PUBLIC_FIREBASE_APP_ID=blah
```

The same variables will be used for the non-dev project, but will go to Vercel instead.

Now go into Project Settings -> Service Accounts and download the JSON there. You will need the "project_id", "private_key", and "client_email" values.

In AWS, enter the following parameters as secure strings...

```
/dev/firebase/project-id
/staging/firebase/project-id
/prod/firebase/project-id

/dev/firebase/client-email
/staging/firebase/client-email
/prod/firebase/client-email
```

For these last values, the value will need to be saved with Advanced settings.

```
/dev/firebase/private-key
/staging/firebase/private-key
/prod/firebase/private-key
```

Both "dev" and "staging" will use the same values. 

### Create Google One Tap Key

Go to https://console.cloud.google.com to create a developer profile.

Need to create credentials for Google GSI, follow the instructions here: https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid

When creating a project, create three projects...

```
{name}-dev
{name}-prod
```

Go to https://console.cloud.google.com/apis/credentials for each project and click "Create Credentials". Click "OAuth client ID" from the dropdown.

Store the client id client side as...

```
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=blah
```

### Create Mapbox Account

Once the Mapbox account has been created, create three different "public" tokens for each of the environments. Set the appropriate URLs for each token.

All of the tokens are public and do not need to be stored in the parameter store. They will all be stored client side as...

```
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=blah
```

### Create Sendgrid Account

When authenticating your domain with Namecheap, make sure to exclude the base URL from the Host in the DNS records.

Create another email address in the Google Business Account called "noreply@email.com". This will be used to send notifications about the platform.

Make sure to give minimal permissions to the API key.

Both dev and staging can share the API key.

Once it's been created, go to the parameter store and add it:
```
/{env}/sendgrid
```

### Create Google reCAPTCHA

There will be a key for the client and for the server. In the client, the variable is:
```
NEXT_PUBLIC_GOOGLE_RECAPTCHA_SITE_KEY=blah
```

And the backend, in the parameter store, it's created as:
```
/{env}/google/recaptcha
```

### Create Vercel Account

In Vercel, take all the public keys in `.env.local` and paste them in as development/preview variables. The dev credentials will match the preview.

As for prod variables, this will have to be done one-by-one while using SSM to make sure the values match.

In the client app, create a _private_ variable in `.env.local` called "NEXT_TOKEN". Just do the below to create it:
```bash
node

require('node:crypto').randomBytes(16).toString('hex')
```

Take the value from the output below and set it as the local variable. Now go back to Vercel and create the "NEXT_TOKEN" as a private env variable and paste it in there.

Finally, go back to AWS and paste that token as a SSM parameter

```
/dev/next/token
/staging/next/token
```

Do the same steps for prod.

### Submit Google Search Console

Just a reminder to submit the site to search.google.com so that it gets crawled/indexed by Google.

### Conclusion

After all accounts have been created, this is how the parameter store should look:
```
/{env}/firebase/client-email
/{env}/firebase/private-key
/{env}/firebase/project-id
/{env}/next/token
/{env}/sendgrid
/{env}/stripe
/{env}/stripe/webhook
/{env}/google/recaptcha
```

This is how the client should look (both in vercel and `.env.local`):
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=blah
NEXT_PUBLIC_CLOUDFRONT_BASE_URL=blah
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=
NEXT_PUBLIC_GOOGLE_RECAPTCHA_SITE_KEY
```

Vercel should only have one server side token:
```
NEXT_TOKEN=
```

## Setting up local project

### Run serverless-offline locally

To run serverless offline locally, make sure that you have `npm ci` already. Then run the below:
```bash
export AWS_PROFILE=bracket
npx serverless offline --reloadHandler
```

### Create docker containers

First step in setting up the project is to start the docker containers for the projects.

```bash
cd docker
docker compose up -d
```

You should see three services spin up...
- serverless-offline
- stripe
- firebase
- postgres

### Run migrations

Now that the postgres container is up and running, you need to run migrations.

```bash
# in root

serverless invoke local -f dbMigration
```

This will run all the migration files in the `src/database/migrations/index.ts` file.


### Creating mock data

There is a bin script you can run to import mock data into the application using factories. But there is a manual step beforehand.

First go into the app (`localhost:3000`) and create an account. I usually just create an account with Google Sign In.

Now go into your database into the `user` table and find your id.

Now you can run the import mock command.

```bash
ENVIRONMENT='dev' ts-node src/bin/importMockData.ts -u {id}
```

## Creating migrations

To create a migration, run...
```bash
# in root

npx ts-node src/database/createMigration.ts -m "{name without spaces}"
```

This will create a new file in the src/database/migrations/* directory.

After setting up the operations for the migration, be sure to import it into the `migrations/index.ts` file.

After importing the file, run the below command...
```bash
# in root

serverless invoke local -f dbMigration
```

## Manual steps

### Before deploy

#### Setup firebase account

#### Setup a stripe dev account

### After deploy

#### Create OpenVPN EC2 instance in public subnet
