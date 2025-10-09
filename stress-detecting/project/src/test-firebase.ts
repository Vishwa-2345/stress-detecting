// Test Firebase connectivity
import FirebaseService from './services/firebaseService';

// Test Firebase connection
async function testFirebase() {
  console.log('Testing Firebase connection...');
  
  try {
    // Test connection
    const connected = await FirebaseService.testConnection();
    console.log('Firebase connection test:', connected ? 'SUCCESS' : 'FAILED');
    
    if (connected) {
      // Test adding feedback
      console.log('Testing feedback storage...');
      const feedbackId = await FirebaseService.addFeedback({
        studentName: 'Test Student',
        studentId: 'TEST001',
        feedback: 'This is a test feedback message',
        mood: 'positive',
        date: new Date().toLocaleDateString()
      });
      
      if (feedbackId) {
        console.log('Feedback added successfully with ID:', feedbackId);
        
        // Test retrieving feedback
        const allFeedback = await FirebaseService.getAllFeedback();
        console.log('Retrieved feedback:', allFeedback);
      } else {
        console.log('Failed to add feedback');
      }
    }
  } catch (error) {
    console.error('Firebase test error:', error);
  }
}

// Run test when this file is imported
testFirebase();