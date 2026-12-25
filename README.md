# User Information Web Application

A secure, cloud-based User Information Web Application built using React, TypeScript, and AWS services. Users can sign in, upload private profile images, manage their personal information, and view their profiles. Admin users can view all registered users' profile information through an Admin Dashboard.

## Features

### User Authentication
- User registration and sign-in using Amazon Cognito User Pools.
- Email verification during registration.
- Secure sign-out functionality.
- Session management.

### Profile Image Management
- Upload profile images to Amazon S3.
- Private image storage.
- Users can upload and access only their own profile images.
- Images are stored using Cognito Identity Pool identity IDs.

### User Profile Management
- Save and retrieve personal information:
  - Name
  - Height
  - Gender
  - Date of Birth
- Profile information is stored in Amazon DynamoDB.
- Users can access their own profile after signing in.

### Admin Dashboard
- Admin users are identified through the Amazon Cognito `Admin` user group.
- Admins can view all registered users' profile information.
- Backend authorization is enforced by AWS Lambda.
- Regular users are denied access to the admin endpoint.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Authentication | Amazon Cognito User Pools |
| Identity Management | Amazon Cognito Identity Pools |
| File Storage | Amazon S3 |
| Database | Amazon DynamoDB |
| Backend | AWS Lambda |
| API | Amazon API Gateway |
| AWS SDK | AWS Amplify JavaScript |
| Region | Asia Pacific (Mumbai) – `ap-south-1` |

## AWS Architecture

```text
                 React Frontend
                       |
          +------------+------------+
          |            |            |
       Cognito       Amplify      API Gateway
       User Pool     Storage          |
          |            |          AWS Lambda
          |         Amazon S3         |
          |            |         DynamoDB
          |            |
       Identity     Private
        Pool        Profile Images

          Admin User
               |
         Cognito Admin Group
               |
         API Gateway
               |
         AWS Lambda
               |
         DynamoDB Scan
               |
        Admin Dashboard
```

## Project Structure

```text
user-information-app/
├── src/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   ├── main.tsx
│   ├── amplify-config.ts
│   ├── aws-exports.ts
│   ├── api-config.ts
│   └── profile-api.ts
├── public/
├── package.json
├── package-lock.json
├── index.html
└── README.md
```

## Prerequisites

- Node.js and npm
- An AWS account
- Amazon Cognito User Pool and Identity Pool
- Amazon S3 bucket
- Amazon DynamoDB table
- AWS Lambda function
- Amazon API Gateway REST API

## Running the Application Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/adarshsuthar162/user-information-app.git
   ```

2. Navigate to the project directory:

   ```bash
   cd user-information-app
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Verify the AWS configuration in:

   - `src/aws-exports.ts`
   - `src/api-config.ts`

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL displayed by Vite, usually:

   ```text
   http://localhost:5173
   ```

## Security Implementation

- Authentication is handled through Amazon Cognito.
- Guest access to the Cognito Identity Pool is disabled.
- S3 permissions restrict authenticated users to their own profile image directory.
- User profile API requests require a valid Cognito token.
- The backend derives the user identity from the authenticated request rather than trusting a user ID supplied by the frontend.
- Admin access is verified on the backend using Cognito group membership.
- Unauthorized users receive HTTP 403 when attempting to access the admin endpoint.

## AWS Resources

The application uses the following AWS resources:

- Amazon Cognito User Pool
- Amazon Cognito Identity Pool
- Cognito `Admin` user group
- Amazon S3 profile image bucket
- Amazon DynamoDB `UserProfiles` table
- AWS Lambda `UserProfileFunction`
- Amazon API Gateway `UserProfileAPI`

## Future Enhancements

- Add profile editing and validation improvements.
- Add profile image replacement and deletion.
- Improve responsive design.
- Add pagination and search to the Admin Dashboard.
- Add automated deployment using CI/CD.

---

**Project:** User Information Web Application  
**Cloud Provider:** Amazon Web Services (AWS)  
**AWS Region:** `ap-south-1`