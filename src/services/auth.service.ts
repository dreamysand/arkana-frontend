import api from '@/src/lib/axios';
import { User } from '@/src/types';

/* =========================
   TYPE RESPONSE
========================= */

export interface LoginResponse {
  token: string;
  user: User;
}

/* =========================
   AUTH SERVICE
========================= */

export const authService = {
  /* ======================
     LOGIN
     -> login()
  ======================= */
  async login(email: string, password: string, role: string): Promise<LoginResponse> {
    const res = await api.post('/user/login', {
      email,
      password,
      role,
    });

    const { token, data: user } = res.data;

    // simpan token
    localStorage.setItem('token', token);

    return { token, user };
  },

  /* ======================
     REGISTER
     -> register()
  ======================= */
  async register(
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string,
    role: string
  ): Promise<User> {
    const res = await api.post('/user/register', {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
      role,
    });

    return res.data.data;
  },

  /* ======================
     REQUEST RESET PASSWORD
     -> resetPasswordRequest()
  ======================= */
  async requestResetPassword(email: string): Promise<string> {
    const res = await api.post('/user/reset-password-request', {
      email,
    });

    return res.data.otp_expires_at;
  },

  /* ======================
     VALIDATE OTP
     -> resetPasswordValidate()
  ======================= */
  async validateOtp(email: string, otp: string): Promise<void> {
    await api.post('/user/reset-password-validate', {
      email,
      otp,
    });
  },

  /* ======================
     RESEND OTP
     -> resendOtp()
  ======================= */
  async resendOtp(email: string): Promise<void> {
    await api.post('/user/resend-otp', {
      email,
    });
  },

  /* ======================
     RESET PASSWORD PROCESS
     -> resetPasswordProcess()
  ======================= */
  async resetPassword(
    email: string,
    password: string,
    passwordConfirmation: string
  ): Promise<void> {
    await api.post('/user/reset-password-process', {
      email,
      password,
      password_confirmation: passwordConfirmation,
    });
  },

  /* ======================
     LOGOUT
     -> logout()
  ======================= */
  async logout(): Promise<void> {
    await api.post('/user/logout');

    localStorage.removeItem('token');
  },
};
