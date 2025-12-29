#!/bin/bash

ENVIRONMENT=${1:-"dev"}
VALID_ENVIRONMENTS=( "staging" "prod" )
AWS_CURRENT_ACCOUNT_ID=$(aws sts get-caller-identity | jq -r '.Account')
AWS_ACCOUNT_ID=506481704343

# checks to make sure that environment is valid
if [[ " ${VALID_ENVIRONMENTS[*]} " != *$ENVIRONMENT* ]]; then
    echo "$ENVIRONMENT is an invaild environment"
    exit
fi

# make sure the proper account is used for deployment
if [ $AWS_CURRENT_ACCOUNT_ID != $AWS_ACCOUNT_ID ]; then
    echo "$AWS_CURRENT_ACCOUNT_ID is not the current AWS account. Switch profiles."
    exit
fi

# makes sure that deploys to prod are deliberate
if [ $ENVIRONMENT == "prod" ]; then
    read -p "You are about to deploy to the prod AWS environment, are you sure? " yn
    case $yn in
        [Yy]* ) 
            ;;
        [Nn]* )
            exit;;
        * ) 
            exit;;
    esac
fi


# run serverless deploy
echo "Deploying $ENVIRONMENT for $AWS_CURRENT_ACCOUNT_ID"
sls deploy -s $ENVIRONMENT --verbose
