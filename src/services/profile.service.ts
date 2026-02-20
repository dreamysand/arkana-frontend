import axios from '@/src/lib/axios';
import { User } from '@/src/types';

export const profileService = {
  updateProfile(
    userId: string,
    payload: FormData // Terima FormData langsung
  ): Promise<User> {
    // Laravel PUT request dengan file upload harus di-spoofing pakai POST + _method=PUT
    if (!payload.has('_method')) {
      payload.append('_method', 'PUT');
    }

    return axios
      .post(`/user/profile-update/${userId}`, payload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      .then(res => res.data.data);
  }
};