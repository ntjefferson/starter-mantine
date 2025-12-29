# Use an official Node runtime as a base image
FROM node:18-alpine

# Set the working directory to /app
WORKDIR /app

# Install Firebase Tools
RUN npm install -g firebase-tools

# Expose the default port used by the Firebase Auth emulator
EXPOSE 9099
EXPOSE 4000

# Copy the Firebase configuration files to the container
COPY firebase.json .
COPY .firebaserc .

# Install dependencies and run the Firebase Auth emulator
CMD ["firebase", "emulators:start", "--only", "auth", "--project", "dev-quesh"]
