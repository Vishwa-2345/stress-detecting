import FirebaseService from './firebaseService';

export interface StudentFeedback {
  id: string;
  studentName: string;
  studentId: string;
  feedback: string;
  timestamp: string;
  mood?: 'positive' | 'neutral' | 'negative';
  date: string;
}

class FeedbackStorage {
  // Initialize with some default data for demonstration
  private getDefaultFeedback(): StudentFeedback[] {
    return [
      {
        id: '1',
        studentName: 'Alice Johnson',
        studentId: 'STU001',
        feedback: 'Had a really challenging day with my exams, feeling quite stressed.',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        mood: 'negative',
        date: new Date(Date.now() - 86400000).toLocaleDateString(),
      },
      {
        id: '2',
        studentName: 'Bob Smith',
        studentId: 'STU002',
        feedback: 'Great day! Finished my project and feeling accomplished.',
        timestamp: new Date(Date.now() - 43200000).toISOString(),
        mood: 'positive',
        date: new Date(Date.now() - 43200000).toLocaleDateString(),
      },
      {
        id: '3',
        studentName: 'Carol Williams',
        studentId: 'STU003',
        feedback: 'It was an okay day, nothing too exciting but not bad either.',
        timestamp: new Date(Date.now() - 21600000).toISOString(),
        mood: 'neutral',
        date: new Date(Date.now() - 21600000).toLocaleDateString(),
      },
    ];
  }

  constructor() {
    // Initialize with default data if Firebase storage is empty
    this.initializeDefaultData();
  }

  private async initializeDefaultData(): Promise<void> {
    try {
      const existing = await this.getAllFeedback();
      if (existing.length === 0) {
        const defaultFeedback = this.getDefaultFeedback();
        for (const feedback of defaultFeedback) {
          await FirebaseService.addFeedback({
            studentName: feedback.studentName,
            studentId: feedback.studentId,
            feedback: feedback.feedback,
            mood: feedback.mood,
            date: feedback.date
          });
        }
      }
    } catch (error) {
      console.error('Error initializing default feedback data:', error);
    }
  }

  // Get all feedback entries
  async getAllFeedback(): Promise<StudentFeedback[]> {
    try {
      return await FirebaseService.getAllFeedback();
    } catch (error) {
      console.error('Error loading feedback from Firebase:', error);
      return [];
    }
  }

  // Add new feedback entry
  async addFeedback(
    studentName: string,
    studentId: string,
    feedback: string
  ): Promise<string> {
    try {
      // Simple mood detection based on keywords
      const mood = this.detectMood(feedback);
      
      const feedbackData = {
        studentName,
        studentId,
        feedback: feedback.trim(),
        mood,
        date: new Date().toLocaleDateString(),
      };

      const id = await FirebaseService.addFeedback(feedbackData);
      return id || Date.now().toString(); // Fallback ID
    } catch (error) {
      console.error('Error adding feedback:', error);
      return Date.now().toString(); // Fallback ID
    }
  }

  // Simple mood detection based on keywords
  private detectMood(feedback: string): 'positive' | 'neutral' | 'negative' {
    const text = feedback.toLowerCase();
    
    const positiveWords = [
      'great', 'good', 'excellent', 'amazing', 'wonderful', 'fantastic', 
      'happy', 'excited', 'accomplished', 'satisfied', 'proud', 'joy',
      'awesome', 'brilliant', 'perfect', 'love', 'beautiful', 'success'
    ];
    
    const negativeWords = [
      'stressed', 'tired', 'overwhelmed', 'anxious', 'worried', 'sad',
      'frustrated', 'angry', 'upset', 'difficult', 'challenging', 'hard',
      'bad', 'terrible', 'awful', 'hate', 'depressed', 'exhausted'
    ];

    const positiveCount = positiveWords.filter(word => text.includes(word)).length;
    const negativeCount = negativeWords.filter(word => text.includes(word)).length;

    if (positiveCount > negativeCount) {
      return 'positive';
    } else if (negativeCount > positiveCount) {
      return 'negative';
    } else {
      return 'neutral';
    }
  }

  // Get feedback by student
  async getFeedbackByStudent(studentId: string): Promise<StudentFeedback[]> {
    const allFeedback = await this.getAllFeedback();
    return allFeedback.filter(feedback => feedback.studentId === studentId);
  }

  // Get recent feedback (last 7 days)
  async getRecentFeedback(days: number = 7): Promise<StudentFeedback[]> {
    const cutoffDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));
    const allFeedback = await this.getAllFeedback();
    return allFeedback.filter(feedback => 
      new Date(feedback.timestamp) >= cutoffDate
    ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  // Get feedback statistics
  async getFeedbackStats(): Promise<{
    total: number;
    positive: number;
    neutral: number;
    negative: number;
    todayCount: number;
  }> {
    const allFeedback = await this.getAllFeedback();
    const today = new Date().toLocaleDateString();
    
    return {
      total: allFeedback.length,
      positive: allFeedback.filter(f => f.mood === 'positive').length,
      neutral: allFeedback.filter(f => f.mood === 'neutral').length,
      negative: allFeedback.filter(f => f.mood === 'negative').length,
      todayCount: allFeedback.filter(f => f.date === today).length,
    };
  }

  // Test Firebase connection
  async testConnection(): Promise<boolean> {
    return await FirebaseService.testConnection();
  }
}

// Create and export a singleton instance
export const feedbackStorage = new FeedbackStorage();