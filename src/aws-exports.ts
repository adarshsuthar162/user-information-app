const awsConfig = {
  Auth: {
    Cognito: {
      userPoolId: 'ap-south-1_sa05ZrxnR',
      userPoolClientId: '745gt9456b8lq71m8u7164lf99',
      identityPoolId: 'ap-south-1:9e9f4401-3ee3-4b92-8902-9a632ef0adaf',
      loginWith: {
        email: true,
      },
    },
  },
  Storage: {
    S3: {
      bucket: 'user-information-app-profile-images-854793094045-ap-south-1-an',
      region: 'ap-south-1',
    },
  },
};

export default awsConfig;