/**
 * User model interface for admin panel
 */
export interface User {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: 'student' | 'admin';
  avatar?: string;
  bio?: string;
  isActive: boolean;
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  createdAt: string;
  updatedAt: string;
}
