# User Information Web Application

A secure, cloud-based User Information Web Application built using React, TypeScript, and Amazon Web Services (AWS).

Users can sign in, upload private profile images, manage their personal information, and view their profiles. Admin users can view all registered users' profile information through an Admin Dashboard.

**Live Application:** <Link not provided due to Public repo>

## Features

### 1. User Authentication
- User registration and sign-in using Amazon Cognito User Pools.
- Email verification during registration.
- Secure sign-out functionality.
- Session management.

### 2. Profile Image Management
- Upload profile images to Amazon S3.
- Private image storage.
- Users can upload and access only their own profile images.
- Images are stored using Cognito Identity Pool identity IDs.
- IAM policies restrict access to each user's own image directory.

### 3. User Profile Management
Users can save and retrieve the following personal information:
- Name
- Height
- Gender
- Date of Birth

Profile information is stored in Amazon DynamoDB.

Users can view their own profile information after successful login.

### 4. Admin Dashboard
- Admin users are identified through the Amazon Cognito `Admin` user group.
- Admins can view all registered users' profile information.
- Backend authorization is enforced through AWS Lambda.
- Regular users are denied access to the admin endpoint.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Frontend Hosting | AWS Amplify Hosting |
| Authentication | Amazon Cognito User Pools |
| Identity Management | Amazon Cognito Identity Pools |
| File Storage | Amazon S3 |
| Database | Amazon DynamoDB |
| Backend | AWS Lambda |
| API | Amazon API Gateway REST API |
| AWS SDK | AWS Amplify JavaScript |
| AWS Region | Asia Pacific (Mumbai) - `ap-south-1` |

## AWS Architecture

The frontend is hosted on AWS Amplify Hosting, while the backend is entirely hosted on AWS Cloud.

```text
                  Users
                    |
                    v
           AWS Amplify Hosting
             React Frontend
                    |
          +---------+---------+
          |                   |
          v                   v
     Amazon Cognito       Amazon S3
     User Pool            Private Profile Images
     Identity Pool        (User-specific access)
          |
          |
     API Gateway REST API
          |
          v
      AWS Lambda
          |
          v
      DynamoDB
      UserProfiles
```

### Admin Request Flow

```text
        Admin User
             |
             v
      Amazon Cognito
       Admin Group
             |
             v
       API Gateway
             |
             v
        AWS Lambda
    (Group Authorization)
             |
             v
        DynamoDB
      (Scan All Profiles)
             |
             v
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

## AWS Resources

The application uses the following AWS resources:

| AWS Service | Resource |
|---|---|
| Amazon Cognito | User Pool |
| Amazon Cognito | Identity Pool |
| Amazon Cognito | `Admin` User Group |
| Amazon S3 | Profile Image Bucket |
| Amazon DynamoDB | `UserProfiles` Table |
| AWS Lambda | `UserProfileFunction` |
| Amazon API Gateway | `UserProfileAPI` |
| AWS Amplify | Frontend Hosting |

## Deployment

The React frontend is deployed using AWS Amplify Hosting and connected to the GitHub repository.

### Frontend Build Configuration

The application uses the following build settings:

- Install command: `npm ci`
- Build command: `npm run build`
- Build output directory: `dist`

### Deployment Process

1. Push the application source code to GitHub.
2. Connect the GitHub repository to AWS Amplify Hosting.
3. Configure the Vite build settings.
4. Deploy the frontend.
5. Configure CORS to allow requests from the deployed frontend.
6. Test authentication, profile management, image uploads, and admin functionality.

## Running the Application Locally

### Prerequisites

- Node.js and npm
- Git
- An AWS account with the required backend resources configured.

### Installation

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

- Authentication is handled through Amazon Cognito User Pools.
- Guest access to the Cognito Identity Pool is disabled.
- S3 permissions restrict authenticated users to their own profile image directory.
- User profile API requests require a valid Cognito authentication token.
- The backend derives the user identity from the authenticated request rather than trusting a user ID supplied by the frontend.
- Admin access is verified on the backend using Cognito group membership.
- Unauthorized users receive HTTP 403 when attempting to access the admin endpoint.
- CORS is configured to allow requests from the local development frontend and deployed Amplify frontend.

## Testing and Verification

The following functionality has been tested successfully:

- User registration, email verification, sign-in, and sign-out.
- Profile image upload and retrieval from private S3 storage.
- Saving and retrieving individual user profiles.
- Admin access to all registered user profiles.
- Restricting regular users from accessing the admin endpoint.
- Clearing previous user data when switching accounts.
- Application functionality through the deployed AWS Amplify URL.

---

**Project:** User Information Web Application  
**Cloud Provider:** Amazon Web Services (AWS)  
**Frontend Hosting:** AWS Amplify Hosting  
**AWS Region:** `ap-south-1`