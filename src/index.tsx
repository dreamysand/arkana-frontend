import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { BookProvider } from '@/src/contexts/BookContext';
import { CategoryProvider } from '@/src/contexts/CategoryContext';
import { RealtimeProvider } from '@/src/contexts/RealtimeContext';
import { ReviewProvider } from '@/src/contexts/ReviewContext';

const user = JSON.parse(localStorage.getItem('user') || 'null');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RealtimeProvider user={user}>
      <AuthProvider>   
        <BookProvider>
          <CategoryProvider>
            <ReviewProvider>
              <App />
            </ReviewProvider>
          </CategoryProvider>
        </BookProvider>
      </AuthProvider>
    </RealtimeProvider>
  </React.StrictMode>
);
