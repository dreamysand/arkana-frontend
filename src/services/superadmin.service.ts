import axios from '@/src/lib/axios';
import { User } from '@/src/types';

/* =======================
   SUPERADMIN SERVICE
======================= */
export interface SuperAdminDashboardData {
  total_users: number;
  active_users: number;
  total_products: number;
}

export const superadminService = {
  addSeller(payload: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) {
    return axios.post('/superadmins/add-seller', {
      name: payload.name,
      email: payload.email,
      password: payload.password,
      password_confirmation: payload.passwordConfirmation
    });
  },

  getDashboard(): Promise<SuperAdminDashboardData> {
    return axios
      .get('/superadmins/dashboard')
      .then(res => res.data.data);
  },

  getUsers(): Promise<User[]> {
    return axios.get('/superadmins/get-users').then(res => res.data.data);
  },

  getSeller(sellerId: string): Promise<User> {
    return axios.get(`/sellers/${sellerId}`).then(res => res.data.data);
  },

  updateSeller(
    sellerId: string,
    payload: {
      name: string;
      nik: string;
      email: string;
      phoneNumber?: string;
      address: string;
      profileImage?: File | null;
    }
  ) {
    const formData = new FormData();

    formData.append('_method', 'PUT');
    formData.append('name', payload.name);
    formData.append('nik', payload.nik);
    formData.append('email', payload.email);
    formData.append('address', payload.address);

    if (payload.phoneNumber) {
      formData.append('phone_number', payload.phoneNumber);
    }

    if (payload.profileImage) {
      formData.append('profile_image', payload.profileImage);
    }

    return axios.post(`/superadmins/update-seller/${sellerId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};
