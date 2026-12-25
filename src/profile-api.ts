import { fetchAuthSession } from 'aws-amplify/auth';
import { API_URL } from './api-config';

export interface UserProfile {
  name: string;
  height: number;
  gender: string;
  dob: string;
}

async function getAuthHeaders() {
  const session = await fetchAuthSession();
  const token = session.tokens?.idToken?.toString();

  if (!token) {
    throw new Error('You must sign in first.');
  }

  return {
    Authorization: token,
    'Content-Type': 'application/json',
  };
}

export async function getProfile() {
  const response = await fetch(`${API_URL}/profile`, {
    method: 'GET',
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error(`Failed to load profile: ${response.status}`);
  }

  return response.json();
}

export async function saveProfile(profile: UserProfile) {
  const response = await fetch(`${API_URL}/profile`, {
    method: 'POST',
    headers: await getAuthHeaders(),
    body: JSON.stringify(profile),
  });

  if (!response.ok) {
    throw new Error(`Failed to save profile: ${response.status}`);
  }

  return response.json();
}


export async function getAllProfiles() {
  const response = await fetch(`${API_URL}/admin/users`, {
    method: 'GET',
    headers: await getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error(`Failed to load all profiles: ${response.status}`);
  }

  return response.json();
}
