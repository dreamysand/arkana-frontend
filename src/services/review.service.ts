import axios from '@/src/lib/axios';
import { 
  Book, 
  Review 
} from '@/src/types';

export const reviewService = {
  async getByBook(bookId: string): Promise<Book> {
    const res = await axios.get(`/reviews/get-reviews-by-book/${bookId}`);
    return res.data.data;
  },

  async checkEligibility(bookId: string) {
    const res = await axios.get(`/reviews/check-eligibility/${bookId}`);
    return res.data;
  },

  async rate(review: Review) {
    return axios.post('/reviews/rate', {
      book_id: review.bookId,
      user_id: review.userId,
      rating: review.rating,
      comment: review.comment
    });
  }
};
