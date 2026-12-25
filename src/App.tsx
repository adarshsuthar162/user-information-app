
import { useState } from 'react';
import {
  signUp,
  confirmSignUp,
  signIn,
  signOut,
  getCurrentUser,
} from 'aws-amplify/auth';
import './App.css';
import { uploadData, getUrl } from 'aws-amplify/storage';
import { getProfile, saveProfile, getAllProfiles } from './profile-api';
import type { UserProfile } from './profile-api';
import { fetchAuthSession } from 'aws-amplify/auth';

function App() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageMessage, setImageMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    height: 0,
    gender: '',
    dob: '',
  });

  const [profileMessage, setProfileMessage] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [allProfiles, setAllProfiles] = useState<
    (UserProfile & { userId: string })[]
  >([]);
  const [adminMessage, setAdminMessage] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  async function handleSignUp() {
    setLoading(true);
    setMessage('');
    try {
      const result = await signUp({
        username: email,
        password,
        options: { userAttributes: { email } },
      });

      if (result.nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        setNeedsConfirmation(true);
        setMessage('A verification code has been sent to your email.');
      } else {
        setMode('signin');
        setMessage('Registration successful. Please sign in.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sign up failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmation() {
    setLoading(true);
    try {
      await confirmSignUp({ username: email, confirmationCode });
      setNeedsConfirmation(false);
      setMode('signin');
      setMessage('Email verified! You can now sign in.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  }


async function loadProfileImage() {
    try {
      const session = await fetchAuthSession();
      const identityId = session.identityId;

      if (!identityId) {
        throw new Error('Could not retrieve Cognito Identity ID.');
      }

      const path = `profile-images/${identityId}/profile.jpg`;

      const result = await getUrl({
        path,
        options: {
          validateObjectExistence: true,
        },
      });

      setImageUrl(result.url.toString());
    } catch (error) {
      setImageUrl('');
    }
  }


  async function loadProfile() {
    setProfileLoading(true);
    setProfileMessage('');

    try {
      const data = await getProfile();


      setProfile({
          name: data.name || '',
          height: Number(data.height || 0),
          gender: data.gender || '',
          dob: data.dob || '',
        });
      
    } catch (error) {
      setProfileMessage(
        error instanceof Error ? error.message : 'Could not load profile.'
      );
    } finally {
      setProfileLoading(false);
    }
  }

  async function loadAdminProfiles() {
    setAdminLoading(true);
    setAdminMessage('');

    try {
      const data = await getAllProfiles();
      setAllProfiles(data);
    } catch (error) {
      setAdminMessage(
        error instanceof Error
          ? error.message
          : 'Could not load all user profiles.'
      );
    } finally {
      setAdminLoading(false);
    }
  }

  async function handleSignIn() {
    setLoading(true);
    setMessage('');
    try {
      const result = await signIn({ username: email, password });

      if (result.isSignedIn) {
        const currentUser = await getCurrentUser();
        setUser(currentUser.username);
        setMessage('');

        // Check Cognito group membership
        const session = await fetchAuthSession();
        const groups = session.tokens?.idToken?.payload?.['cognito:groups'];

        const adminUser = Array.isArray(groups) && groups.includes('Admin');
        setIsAdmin(adminUser);

        await loadProfile();
        await loadProfileImage();

        if (adminUser) {
          await loadAdminProfiles();
        }
      } else {
        setMessage(`Additional step required: ${result.nextStep.signInStep}`);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    setUser('');
    setPassword('');
    setProfile({
      name: '',
      height: 0,
      gender: '',
      dob: '',
    });
    setProfileMessage('');
    setImageUrl('');
    setImageMessage('');
    setIsAdmin(false);
    setAllProfiles([]);
    setAdminMessage('');
    setMessage('You have signed out successfully.');
  }

  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setProfileSaving(true);
    setProfileMessage('');

    try {
      await saveProfile(profile);
      setProfileMessage('Profile saved successfully!');
    } catch (error) {
      setProfileMessage(
        error instanceof Error ? error.message : 'Could not save profile.'
      );
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setImageMessage('Please select an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageMessage('Image size must be less than 5 MB.');
      return;
    }

    setUploading(true);
    setImageMessage('');

    try {
      const session = await fetchAuthSession();
      const identityId = session.identityId;

      if (!identityId) {
        throw new Error('Could not retrieve Cognito Identity ID.');
      }

      const path = `profile-images/${identityId}/profile.jpg`;

      await uploadData({
        path,
        data: file,
        options: {
          contentType: file.type,
        },
      }).result;

      const result = await getUrl({
        path,
        options: {
          validateObjectExistence: true,
        },
      });

      setImageUrl(result.url.toString());
      setImageMessage('Profile image uploaded successfully!');
    } catch (error) {
      setImageMessage(
        error instanceof Error ? error.message : 'Image upload failed.'
      );
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  return (
    <main className="app-shell">
      <section className="brand-panel">
        <div className="brand-content">
          <div className="brand-logo">UI</div>
          <h1>Your information.<br />Your control.</h1>
          <p>
            A secure place to manage your personal profile,
            information and profile picture.
          </p>
          <div className="brand-footer">USER INFORMATION PORTAL</div>
        </div>
        <div className="brand-decoration decoration-one" />
        <div className="brand-decoration decoration-two" />
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          {user ? (
            <div className="welcome-view">
              <div className="success-icon">✓</div>
              <span className="eyebrow">AUTHENTICATION SUCCESSFUL</span>
              <h2>Welcome back!</h2>
              <p className="subtitle">
                You are successfully signed in to your account.
              </p>
              <div className="user-info">
                <span className="avatar">
                  {user.charAt(0).toUpperCase()}
                </span>
                <div>
                  <strong>{user}</strong>
                  <span>Signed in</span>
                </div>
              </div>
              <div className="profile-form-section">
                <h3>Your Personal Information</h3>

                {profileLoading ? (
                  <p>Loading your profile...</p>
                ) : (
                  <form onSubmit={handleSaveProfile}>
                    <label htmlFor="fullName">Full Name</label>
                    <input
                      id="fullName"
                      type="text"
                      value={profile.name}
                      onChange={(e) =>
                        setProfile({ ...profile, name: e.target.value })
                      }
                      placeholder="Enter your full name"
                      required
                    />

                    <label htmlFor="height">Height (cm)</label>
                    <input
                      id="height"
                      type="number"
                      min="1"
                      max="300"
                      value={profile.height || ''}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          height: Number(e.target.value),
                        })
                      }
                      placeholder="Enter your height"
                      required
                    />

                    <label htmlFor="gender">Gender</label>
                    <select
                      id="gender"
                      value={profile.gender}
                      onChange={(e) =>
                        setProfile({ ...profile, gender: e.target.value })
                      }
                      required
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>

                    <label htmlFor="dob">Date of Birth</label>
                    <input
                      id="dob"
                      type="date"
                      value={profile.dob}
                      onChange={(e) =>
                        setProfile({ ...profile, dob: e.target.value })
                      }
                      required
                    />

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={profileSaving}
                    >
                      {profileSaving ? 'Saving...' : 'Save Profile'}
                    </button>

                    {profileMessage && (
                      <p className="image-message">{profileMessage}</p>
                    )}
                  </form>
                )}
              </div>

              {isAdmin && (
                <div className="profile-form-section admin-section">
                  <h3>Admin Dashboard</h3>
                  <p>View all registered users and their profile information.</p>

                  {adminLoading ? (
                    <p>Loading all user profiles...</p>
                  ) : adminMessage ? (
                    <p className="image-message">{adminMessage}</p>
                  ) : (
                    <>
                      <p>Total registered profiles: {allProfiles.length}</p>

                      <div className="admin-table-container">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>Name</th>
                              <th>User ID</th>
                              <th>Height (cm)</th>
                              <th>Gender</th>
                              <th>Date of Birth</th>
                            </tr>
                          </thead>
                          <tbody>
                            {allProfiles.map((item) => (
                              <tr key={item.userId}>
                                <td>{item.name}</td>
                                <td>{item.userId}</td>
                                <td>{item.height}</td>
                                <td>{item.gender}</td>
                                <td>{item.dob}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              )}


              <div className="profile-image-section">
                <h3>Profile Picture</h3>

                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Your profile"
                    className="profile-image"
                  />
                )}

                <label htmlFor="profileImage" className="upload-button">
                  {uploading ? 'Uploading...' : 'Upload Profile Image'}
                </label>

                <input
                  id="profileImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  hidden
                />

                {imageMessage && (
                  <p className="image-message">{imageMessage}</p>
                )}
              </div>
              <button className="primary-button" onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <span className="eyebrow">WELCOME TO YOUR PORTAL</span>
              <h2>
                {needsConfirmation
                  ? 'Verify your email'
                  : mode === 'signin'
                    ? 'Sign in to your account'
                    : 'Create your account'}
              </h2>
              <p className="subtitle">
                {needsConfirmation
                  ? 'Enter the verification code sent to your email.'
                  : mode === 'signin'
                    ? 'Enter your details to access your account.'
                    : 'Get started by creating your account.'}
              </p>

              {!needsConfirmation ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    mode === 'signin' ? handleSignIn() : handleSignUp();
                  }}
                >
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />

                  <label htmlFor="password">Password</label>
                  <div className="password-field">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>

                  <button className="primary-button" disabled={loading}>
                    {loading
                      ? 'Please wait...'
                      : mode === 'signin'
                        ? 'Sign In'
                        : 'Create Account'}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleConfirmation();
                  }}
                >
                  <label htmlFor="code">Verification code</label>
                  <input
                    id="code"
                    value={confirmationCode}
                    onChange={(e) => setConfirmationCode(e.target.value)}
                    placeholder="Enter verification code"
                    required
                  />
                  <button className="primary-button" disabled={loading}>
                    {loading ? 'Verifying...' : 'Verify Email'}
                  </button>
                </form>
              )}

              {message && <div className="message">{message}</div>}

              {!needsConfirmation && (
                <div className="switch-mode">
                  {mode === 'signin'
                    ? "Don't have an account?"
                    : 'Already have an account?'}
                  <button
                    onClick={() => {
                      setMode(mode === 'signin' ? 'signup' : 'signin');
                      setMessage('');
                    }}
                  >
                    {mode === 'signin' ? 'Sign Up' : 'Sign In'}
                  </button>
                </div>
              )}
            </>
          )}

          <div className="card-footer">
            Protected by Amazon Cognito authentication
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
