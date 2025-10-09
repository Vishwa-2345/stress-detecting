// Firebase configuration for frontend
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push, set, get, update, remove } from 'firebase/database';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyApOaYv2W6pz0HqkUh5k6wzyHFs44DsKBs",
  authDomain: "stress-detection-6c6fb.firebaseapp.com",
  databaseURL: "https://stress-detection-6c6fb-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "stress-detection-6c6fb",
  storageBucket: "stress-detection-6c6fb.firebasestorage.app",
  messagingSenderId: "545772567029",
  appId: "1:545772567029:web:c498a1a72a12ca756708bc",
  measurementId: "G-BM8LPLKL5T"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Firebase Database Helper Class
export class FirebaseService {
  // Student Feedback Operations
  static async addFeedback(feedbackData: {
    studentName: string;
    studentId: string;
    feedback: string;
    mood?: string;
    date: string;
  }): Promise<string | null> {
    try {
      const feedbackRef = ref(database, 'student_feedback');
      const newFeedbackRef = push(feedbackRef);
      
      const feedbackWithMetadata = {
        ...feedbackData,
        timestamp: new Date().toISOString(),
        id: newFeedbackRef.key
      };
      
      await set(newFeedbackRef, feedbackWithMetadata);
      console.log('Feedback successfully added to Firebase:', newFeedbackRef.key);
      return newFeedbackRef.key;
    } catch (error) {
      console.error('Error adding feedback to Firebase:', error);
      return null;
    }
  }

  static async getAllFeedback(): Promise<any[]> {
    try {
      const feedbackRef = ref(database, 'student_feedback');
      const snapshot = await get(feedbackRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.values(data);
      }
      return [];
    } catch (error) {
      console.error('Error getting feedback from Firebase:', error);
      return [];
    }
  }

  // Counselling Request Operations
  static async addCounsellingRequest(requestData: {
    student_name: string;
    student_id: string;
    student_email: string;
    reason: string;
    urgency: string;
    preferred_time?: string;
    status: string;
  }): Promise<string | null> {
    try {
      const requestsRef = ref(database, 'counselling_requests');
      const newRequestRef = push(requestsRef);
      
      const requestWithMetadata = {
        ...requestData,
        timestamp: new Date().toISOString(),
        id: newRequestRef.key
      };
      
      await set(newRequestRef, requestWithMetadata);
      console.log('Counselling request successfully added to Firebase:', newRequestRef.key);
      return newRequestRef.key;
    } catch (error) {
      console.error('Error adding counselling request to Firebase:', error);
      return null;
    }
  }

  static async getAllCounsellingRequests(): Promise<any[]> {
    try {
      const requestsRef = ref(database, 'counselling_requests');
      const snapshot = await get(requestsRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.values(data);
      }
      return [];
    } catch (error) {
      console.error('Error getting counselling requests from Firebase:', error);
      return [];
    }
  }

  static async updateCounsellingRequest(requestId: string, updates: any): Promise<boolean> {
    try {
      const requestRef = ref(database, `counselling_requests/${requestId}`);
      await update(requestRef, updates);
      console.log('Counselling request updated in Firebase:', requestId);
      return true;
    } catch (error) {
      console.error('Error updating counselling request in Firebase:', error);
      return false;
    }
  }

  // Anonymous Messages Operations
  static async addAnonymousMessage(messageData: {
    message: string;
    student_name: string;
  }): Promise<string | null> {
    try {
      const messagesRef = ref(database, 'anonymous_messages');
      const newMessageRef = push(messagesRef);
      
      const messageWithMetadata = {
        ...messageData,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleString(),
        id: newMessageRef.key
      };
      
      await set(newMessageRef, messageWithMetadata);
      console.log('Anonymous message successfully added to Firebase:', newMessageRef.key);
      return newMessageRef.key;
    } catch (error) {
      console.error('Error adding anonymous message to Firebase:', error);
      return null;
    }
  }

  static async getAllAnonymousMessages(): Promise<any[]> {
    try {
      const messagesRef = ref(database, 'anonymous_messages');
      const snapshot = await get(messagesRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.values(data);
      }
      return [];
    } catch (error) {
      console.error('Error getting anonymous messages from Firebase:', error);
      return [];
    }
  }

  // Test connection
  static async testConnection(): Promise<boolean> {
    try {
      console.log('Testing Firebase connection...');
      const testRef = ref(database, 'test');
      await set(testRef, {
        message: 'Connection test',
        timestamp: new Date().toISOString()
      });
      console.log('Firebase connection test successful');
      
      // Try to read back the data
      const snapshot = await get(testRef);
      if (snapshot.exists()) {
        console.log('Firebase read test successful:', snapshot.val());
        return true;
      } else {
        console.log('Firebase read test failed: no data found');
        return false;
      }
    } catch (error) {
      console.error('Firebase connection test failed:', error);
      if (error instanceof Error) {
        console.error('Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
      }
      return false;
    }
  }
}

export { database, ref, push, set, get, update, remove };
export default FirebaseService;
