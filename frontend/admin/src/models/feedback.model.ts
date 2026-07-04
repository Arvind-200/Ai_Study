/**
 * Feedback model interface
 */
export interface Feedback {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  type: 'bug' | 'feature' | 'improvement' | 'general';
  subject: string;
  message: string;
  rating?: number;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: string;
  updatedAt: string;
}
