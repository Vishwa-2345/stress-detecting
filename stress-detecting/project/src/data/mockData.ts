export interface Student {
  id: number;
  regNo: string;
  name: string;
  email: string;
  password: string;
  class: string;
  section: string;
  mentorId: number;
  stressData: {
    text: { positive: number; neutral: number; negative: number };
    camera: { avg: number };
    keywords: string[];
    timeline: { month: string; stress: number }[];
  };
}

export interface Staff {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  subjects: string[];
  mentees: number[];
  requests: { id: number; message: string; date: string; status: 'pending' | 'accepted' }[];
}

export interface Admin {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface Book {
  id: number;
  title: string;
  topic: string;
  description: string;
  link: string;
  coverColor: string;
}

export interface Video {
  id: number;
  title: string;
  topic: string;
  description: string;
  youtubeId: string;
  duration: string;
  thumbnail: string;
  channel: string;
  views: string;
}

export interface AnonymousMessage {
  id: number;
  studentId: number;
  message: string;
  date: string;
}

export const studentsData: Student[] = [
  {
    id: 1,
    regNo: "STU1001",
    name: "Alice Johnson",
    email: "student@gmail.com",
    password: "student123",
    class: "12",
    section: "A",
    mentorId: 1,
    stressData: {
      text: { positive: 30, neutral: 20, negative: 50 },
      camera: { avg: 78 },
      keywords: ["exam", "family pressure", "assignments"],
      timeline: [
        { month: "Jan", stress: 72 },
        { month: "Feb", stress: 78 },
        { month: "Mar", stress: 80 },
      ],
    },
  },
  {
    id: 2,
    regNo: "STU1002",
    name: "Bob Smith",
    email: "bob@student.com",
    password: "student123",
    class: "12",
    section: "A",
    mentorId: 1,
    stressData: {
      text: { positive: 60, neutral: 25, negative: 15 },
      camera: { avg: 45 },
      keywords: ["sports", "friends", "study"],
      timeline: [
        { month: "Jan", stress: 40 },
        { month: "Feb", stress: 45 },
        { month: "Mar", stress: 42 },
      ],
    },
  },
  {
    id: 3,
    regNo: "STU1003",
    name: "Carol Davis",
    email: "carol@student.com",
    password: "student123",
    class: "12",
    section: "B",
    mentorId: 1,
    stressData: {
      text: { positive: 35, neutral: 30, negative: 35 },
      camera: { avg: 68 },
      keywords: ["projects", "deadlines", "sleep"],
      timeline: [
        { month: "Jan", stress: 65 },
        { month: "Feb", stress: 70 },
        { month: "Mar", stress: 68 },
      ],
    },
  },
  {
    id: 4,
    regNo: "STU1004",
    name: "David Wilson",
    email: "david@student.com",
    password: "student123",
    class: "11",
    section: "A",
    mentorId: 1,
    stressData: {
      text: { positive: 20, neutral: 25, negative: 55 },
      camera: { avg: 82 },
      keywords: ["anxiety", "peer pressure", "exams"],
      timeline: [
        { month: "Jan", stress: 80 },
        { month: "Feb", stress: 82 },
        { month: "Mar", stress: 85 },
      ],
    },
  },
  {
    id: 5,
    regNo: "STU1005",
    name: "Emma Brown",
    email: "emma@student.com",
    password: "student123",
    class: "11",
    section: "B",
    mentorId: 1,
    stressData: {
      text: { positive: 55, neutral: 30, negative: 15 },
      camera: { avg: 40 },
      keywords: ["confidence", "activities", "balance"],
      timeline: [
        { month: "Jan", stress: 38 },
        { month: "Feb", stress: 40 },
        { month: "Mar", stress: 42 },
      ],
    },
  },
  {
    id: 6,
    regNo: "STU1006",
    name: "Frank Miller",
    email: "frank@student.com",
    password: "student123",
    class: "12",
    section: "C",
    mentorId: 2,
    stressData: {
      text: { positive: 25, neutral: 30, negative: 45 },
      camera: { avg: 76 },
      keywords: ["workload", "time management", "stress"],
      timeline: [
        { month: "Jan", stress: 74 },
        { month: "Feb", stress: 76 },
        { month: "Mar", stress: 78 },
      ],
    },
  },
  {
    id: 7,
    regNo: "STU1007",
    name: "Grace Lee",
    email: "grace@student.com",
    password: "student123",
    class: "12",
    section: "C",
    mentorId: 2,
    stressData: {
      text: { positive: 65, neutral: 25, negative: 10 },
      camera: { avg: 35 },
      keywords: ["happy", "motivated", "goals"],
      timeline: [
        { month: "Jan", stress: 32 },
        { month: "Feb", stress: 35 },
        { month: "Mar", stress: 38 },
      ],
    },
  },
  {
    id: 8,
    regNo: "STU1008",
    name: "Henry Taylor",
    email: "henry@student.com",
    password: "student123",
    class: "11",
    section: "C",
    mentorId: 2,
    stressData: {
      text: { positive: 40, neutral: 35, negative: 25 },
      camera: { avg: 58 },
      keywords: ["focus", "concentration", "studies"],
      timeline: [
        { month: "Jan", stress: 55 },
        { month: "Feb", stress: 58 },
        { month: "Mar", stress: 60 },
      ],
    },
  },
  {
    id: 9,
    regNo: "STU1009",
    name: "Ivy Anderson",
    email: "ivy@student.com",
    password: "student123",
    class: "11",
    section: "A",
    mentorId: 2,
    stressData: {
      text: { positive: 30, neutral: 25, negative: 45 },
      camera: { avg: 72 },
      keywords: ["overwhelmed", "homework", "tired"],
      timeline: [
        { month: "Jan", stress: 70 },
        { month: "Feb", stress: 72 },
        { month: "Mar", stress: 74 },
      ],
    },
  },
  {
    id: 10,
    regNo: "STU1010",
    name: "Jack Thomas",
    email: "jack@student.com",
    password: "student123",
    class: "12",
    section: "B",
    mentorId: 2,
    stressData: {
      text: { positive: 50, neutral: 30, negative: 20 },
      camera: { avg: 48 },
      keywords: ["balanced", "routine", "health"],
      timeline: [
        { month: "Jan", stress: 45 },
        { month: "Feb", stress: 48 },
        { month: "Mar", stress: 50 },
      ],
    },
  },
  {
    id: 11,
    regNo: "STU1011",
    name: "Karen White",
    email: "karen@student.com",
    password: "student123",
    class: "12",
    section: "A",
    mentorId: 3,
    stressData: {
      text: { positive: 22, neutral: 28, negative: 50 },
      camera: { avg: 79 },
      keywords: ["burnout", "pressure", "grades"],
      timeline: [
        { month: "Jan", stress: 77 },
        { month: "Feb", stress: 79 },
        { month: "Mar", stress: 81 },
      ],
    },
  },
  {
    id: 12,
    regNo: "STU1012",
    name: "Leo Martin",
    email: "leo@student.com",
    password: "student123",
    class: "11",
    section: "B",
    mentorId: 3,
    stressData: {
      text: { positive: 58, neutral: 27, negative: 15 },
      camera: { avg: 42 },
      keywords: ["positive", "exercise", "wellness"],
      timeline: [
        { month: "Jan", stress: 40 },
        { month: "Feb", stress: 42 },
        { month: "Mar", stress: 44 },
      ],
    },
  },
  {
    id: 13,
    regNo: "STU1013",
    name: "Mia Garcia",
    email: "mia@student.com",
    password: "student123",
    class: "12",
    section: "C",
    mentorId: 3,
    stressData: {
      text: { positive: 45, neutral: 30, negative: 25 },
      camera: { avg: 52 },
      keywords: ["challenges", "growth", "learning"],
      timeline: [
        { month: "Jan", stress: 50 },
        { month: "Feb", stress: 52 },
        { month: "Mar", stress: 54 },
      ],
    },
  },
  {
    id: 14,
    regNo: "STU1014",
    name: "Nathan Clark",
    email: "nathan@student.com",
    password: "student123",
    class: "11",
    section: "C",
    mentorId: 3,
    stressData: {
      text: { positive: 28, neutral: 32, negative: 40 },
      camera: { avg: 70 },
      keywords: ["stress", "difficult", "struggle"],
      timeline: [
        { month: "Jan", stress: 68 },
        { month: "Feb", stress: 70 },
        { month: "Mar", stress: 72 },
      ],
    },
  },
  {
    id: 15,
    regNo: "STU1015",
    name: "Olivia Rodriguez",
    email: "olivia@student.com",
    password: "student123",
    class: "12",
    section: "B",
    mentorId: 3,
    stressData: {
      text: { positive: 62, neutral: 23, negative: 15 },
      camera: { avg: 38 },
      keywords: ["optimistic", "hopeful", "determined"],
      timeline: [
        { month: "Jan", stress: 35 },
        { month: "Feb", stress: 38 },
        { month: "Mar", stress: 40 },
      ],
    },
  },
  {
    id: 16,
    regNo: "STU1016",
    name: "Peter Lewis",
    email: "peter@student.com",
    password: "student123",
    class: "12",
    section: "A",
    mentorId: 4,
    stressData: {
      text: { positive: 18, neutral: 22, negative: 60 },
      camera: { avg: 85 },
      keywords: ["depressed", "lonely", "help"],
      timeline: [
        { month: "Jan", stress: 83 },
        { month: "Feb", stress: 85 },
        { month: "Mar", stress: 87 },
      ],
    },
  },
  {
    id: 17,
    regNo: "STU1017",
    name: "Quinn Walker",
    email: "quinn@student.com",
    password: "student123",
    class: "11",
    section: "A",
    mentorId: 4,
    stressData: {
      text: { positive: 52, neutral: 28, negative: 20 },
      camera: { avg: 46 },
      keywords: ["manageable", "coping", "support"],
      timeline: [
        { month: "Jan", stress: 44 },
        { month: "Feb", stress: 46 },
        { month: "Mar", stress: 48 },
      ],
    },
  },
  {
    id: 18,
    regNo: "STU1018",
    name: "Rachel Hall",
    email: "rachel@student.com",
    password: "student123",
    class: "12",
    section: "B",
    mentorId: 4,
    stressData: {
      text: { positive: 38, neutral: 32, negative: 30 },
      camera: { avg: 62 },
      keywords: ["moderate", "okay", "neutral"],
      timeline: [
        { month: "Jan", stress: 60 },
        { month: "Feb", stress: 62 },
        { month: "Mar", stress: 64 },
      ],
    },
  },
  {
    id: 19,
    regNo: "STU1019",
    name: "Sam Young",
    email: "sam@student.com",
    password: "student123",
    class: "11",
    section: "B",
    mentorId: 4,
    stressData: {
      text: { positive: 70, neutral: 20, negative: 10 },
      camera: { avg: 32 },
      keywords: ["excellent", "thriving", "energetic"],
      timeline: [
        { month: "Jan", stress: 30 },
        { month: "Feb", stress: 32 },
        { month: "Mar", stress: 34 },
      ],
    },
  },
  {
    id: 20,
    regNo: "STU1020",
    name: "Tina King",
    email: "tina@student.com",
    password: "student123",
    class: "12",
    section: "C",
    mentorId: 4,
    stressData: {
      text: { positive: 32, neutral: 28, negative: 40 },
      camera: { avg: 66 },
      keywords: ["worried", "uncertain", "anxious"],
      timeline: [
        { month: "Jan", stress: 64 },
        { month: "Feb", stress: 66 },
        { month: "Mar", stress: 68 },
      ],
    },
  },
  {
    id: 21,
    regNo: "STU1021",
    name: "Uma Scott",
    email: "uma@student.com",
    password: "student123",
    class: "12",
    section: "A",
    mentorId: 5,
    stressData: {
      text: { positive: 48, neutral: 32, negative: 20 },
      camera: { avg: 50 },
      keywords: ["stable", "consistent", "progress"],
      timeline: [
        { month: "Jan", stress: 48 },
        { month: "Feb", stress: 50 },
        { month: "Mar", stress: 52 },
      ],
    },
  },
  {
    id: 22,
    regNo: "STU1022",
    name: "Victor Green",
    email: "victor@student.com",
    password: "student123",
    class: "11",
    section: "C",
    mentorId: 5,
    stressData: {
      text: { positive: 25, neutral: 30, negative: 45 },
      camera: { avg: 74 },
      keywords: ["tension", "problems", "issues"],
      timeline: [
        { month: "Jan", stress: 72 },
        { month: "Feb", stress: 74 },
        { month: "Mar", stress: 76 },
      ],
    },
  },
  {
    id: 23,
    regNo: "STU1023",
    name: "Wendy Adams",
    email: "wendy@student.com",
    password: "student123",
    class: "12",
    section: "B",
    mentorId: 5,
    stressData: {
      text: { positive: 60, neutral: 25, negative: 15 },
      camera: { avg: 41 },
      keywords: ["peaceful", "calm", "relaxed"],
      timeline: [
        { month: "Jan", stress: 39 },
        { month: "Feb", stress: 41 },
        { month: "Mar", stress: 43 },
      ],
    },
  },
  {
    id: 24,
    regNo: "STU1024",
    name: "Xavier Baker",
    email: "xavier@student.com",
    password: "student123",
    class: "11",
    section: "A",
    mentorId: 5,
    stressData: {
      text: { positive: 42, neutral: 33, negative: 25 },
      camera: { avg: 56 },
      keywords: ["improving", "better", "hopeful"],
      timeline: [
        { month: "Jan", stress: 54 },
        { month: "Feb", stress: 56 },
        { month: "Mar", stress: 58 },
      ],
    },
  },
  {
    id: 25,
    regNo: "STU1025",
    name: "Yara Nelson",
    email: "yara@student.com",
    password: "student123",
    class: "12",
    section: "C",
    mentorId: 5,
    stressData: {
      text: { positive: 35, neutral: 30, negative: 35 },
      camera: { avg: 65 },
      keywords: ["mixed", "variable", "fluctuating"],
      timeline: [
        { month: "Jan", stress: 63 },
        { month: "Feb", stress: 65 },
        { month: "Mar", stress: 67 },
      ],
    },
  },
];

export const staffData: Staff[] = [
  {
    id: 1,
    name: "Mr. John Doe",
    email: "staff@gmail.com",
    password: "staff123",
    role: "staff",
    subjects: ["Math", "Physics"],
    mentees: [1, 2, 3, 4, 5],
    requests: [
      {
        id: 1,
        message: "Need counseling support for Alice Johnson (STU1001) - showing high stress levels",
        date: "2025-10-05",
        status: "pending",
      },
    ],
  },
  {
    id: 2,
    name: "Ms. Jane Smith",
    email: "jane@staff.com",
    password: "staff123",
    role: "staff",
    subjects: ["Chemistry", "Biology"],
    mentees: [6, 7, 8, 9, 10],
    requests: [
      {
        id: 2,
        message: "Frank Miller (STU1006) requires immediate attention - stress level 76%",
        date: "2025-10-04",
        status: "accepted",
      },
    ],
  },
  {
    id: 3,
    name: "Dr. Robert Johnson",
    email: "robert@staff.com",
    password: "staff123",
    role: "staff",
    subjects: ["English", "History"],
    mentees: [11, 12, 13, 14, 15],
    requests: [
      {
        id: 3,
        message: "Karen White (STU1011) experiencing burnout - requesting counseling session",
        date: "2025-10-03",
        status: "pending",
      },
    ],
  },
  {
    id: 4,
    name: "Prof. Emily Davis",
    email: "emily@staff.com",
    password: "staff123",
    role: "staff",
    subjects: ["Computer Science", "Mathematics"],
    mentees: [16, 17, 18, 19, 20],
    requests: [
      {
        id: 4,
        message: "Peter Lewis (STU1016) showing critical stress levels - urgent intervention needed",
        date: "2025-10-02",
        status: "accepted",
      },
    ],
  },
  {
    id: 5,
    name: "Mr. Michael Wilson",
    email: "michael@staff.com",
    password: "staff123",
    role: "staff",
    subjects: ["Physical Education", "Arts"],
    mentees: [21, 22, 23, 24, 25],
    requests: [
      {
        id: 5,
        message: "Victor Green (STU1022) under stress - recommend wellness program",
        date: "2025-10-01",
        status: "pending",
      },
    ],
  },
];

export const adminData: Admin[] = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@gmail.com",
    password: "admin123",
    role: "admin",
  },
];

export const booksData: Book[] = [
  {
    id: 1,
    title: "The Power of Now",
    topic: "Mindfulness & Present Moment",
    description: "A guide to spiritual enlightenment focusing on living in the present moment and reducing stress through mindfulness practices.",
    link: "https://example.com/books/power-of-now",
    coverColor: "bg-blue-500",
  },
  {
    id: 2,
    title: "Atomic Habits",
    topic: "Habit Formation & Productivity",
    description: "Learn how tiny changes can lead to remarkable results. Build good habits, break bad ones, and master the tiny behaviors that lead to success.",
    link: "https://example.com/books/atomic-habits",
    coverColor: "bg-green-500",
  },
  {
    id: 3,
    title: "The Relaxation Response",
    topic: "Stress Relief Techniques",
    description: "A scientifically proven approach to counteract the harmful effects of stress through simple relaxation techniques you can practice daily.",
    link: "https://example.com/books/relaxation-response",
    coverColor: "bg-purple-500",
  },
  {
    id: 4,
    title: "Mindfulness for Beginners",
    topic: "Meditation & Awareness",
    description: "An accessible introduction to mindfulness meditation and its benefits for reducing stress, anxiety, and improving overall well-being.",
    link: "https://example.com/books/mindfulness-beginners",
    coverColor: "bg-teal-500",
  },
  {
    id: 5,
    title: "The Stress-Proof Brain",
    topic: "Neuroscience & Resilience",
    description: "Master your emotional response to stress using neuroscience-based techniques to build resilience and emotional strength.",
    link: "https://example.com/books/stress-proof-brain",
    coverColor: "bg-orange-500",
  },
  {
    id: 6,
    title: "Calm: Working Through Life's Daily Stresses",
    topic: "Daily Stress Management",
    description: "Practical strategies for managing everyday stressors with mindfulness, breathing techniques, and positive psychology exercises.",
    link: "https://example.com/books/calm",
    coverColor: "bg-indigo-500",
  },
  {
    id: 7,
    title: "The Art of Rest",
    topic: "Rest & Recovery",
    description: "Discover the ten types of rest that can restore your energy, creativity, and sense of well-being in our fast-paced world.",
    link: "https://example.com/books/art-of-rest",
    coverColor: "bg-pink-500",
  },
  {
    id: 8,
    title: "Breathe: The Simple, Revolutionary 14-Day Program",
    topic: "Breathing & Anxiety",
    description: "Learn powerful breathing techniques to reduce anxiety, improve focus, and achieve a calm, balanced state of mind.",
    link: "https://example.com/books/breathe",
    coverColor: "bg-cyan-500",
  },
];

export const videosData: Video[] = [
  {
    id: 1,
    title: "10 Minutes of Funny Animal Videos to Make You Laugh",
    topic: "Comedy & Relaxation",
    description: "A compilation of hilarious animal moments that will instantly boost your mood and help you forget your stress.",
    youtubeId: "G7RgN9ijwE4",
    duration: "10:23",
    thumbnail: "https://img.youtube.com/vi/G7RgN9ijwE4/maxresdefault.jpg",
    channel: "Funny Pet Videos",
    views: "2.3M views"
  },
  {
    id: 2,
    title: "Stand-Up Comedy: Best Stress Relief Jokes",
    topic: "Comedy & Humor",
    description: "Professional comedians share their funniest takes on student life, exams, and daily stress situations.",
    youtubeId: "QZXc39hT8t4",
    duration: "15:42",
    thumbnail: "https://img.youtube.com/vi/QZXc39hT8t4/maxresdefault.jpg",
    channel: "Comedy Central",
    views: "1.8M views"
  },
  {
    id: 3,
    title: "Guided Meditation for Students - 10 Minutes",
    topic: "Meditation & Mindfulness",
    description: "A calming guided meditation specifically designed for students to reduce anxiety and improve focus.",
    youtubeId: "ZToicYcHIOU",
    duration: "10:15",
    thumbnail: "https://img.youtube.com/vi/ZToicYcHIOU/maxresdefault.jpg",
    channel: "Headspace",
    views: "4.2M views"
  },
  {
    id: 4,
    title: "Epic Fails Compilation - Try Not to Laugh",
    topic: "Comedy & Entertainment",
    description: "Hilarious compilation of epic fails that will have you laughing and feeling better about your own mistakes.",
    youtubeId: "bFEoMO0pc7k",
    duration: "8:30",
    thumbnail: "https://img.youtube.com/vi/bFEoMO0pc7k/maxresdefault.jpg",
    channel: "FailArmy",
    views: "5.7M views"
  },
  {
    id: 5,
    title: "Relaxing Nature Sounds for Study & Sleep",
    topic: "Relaxation & Focus",
    description: "Beautiful nature scenes with calming sounds to help you relax, focus on studies, or fall asleep peacefully.",
    youtubeId: "1ZYbU82GVz4",
    duration: "60:00",
    thumbnail: "https://img.youtube.com/vi/1ZYbU82GVz4/maxresdefault.jpg",
    channel: "Relaxing Sounds",
    views: "3.1M views"
  },
  {
    id: 6,
    title: "Quick Yoga for Stress Relief - 5 Minutes",
    topic: "Exercise & Wellness",
    description: "Simple yoga poses and stretches you can do in your dorm room to release tension and reduce stress.",
    youtubeId: "Nz7Kf3ZsJdc",
    duration: "5:45",
    thumbnail: "https://img.youtube.com/vi/Nz7Kf3ZsJdc/maxresdefault.jpg",
    channel: "Yoga with Adriene",
    views: "2.9M views"
  },
  {
    id: 7,
    title: "Funny Student Life Memes Compilation",
    topic: "Comedy & Relatability",
    description: "A collection of the most relatable and funny student life memes that will make you realize you're not alone.",
    youtubeId: "hFZFjoX2cGg",
    duration: "7:12",
    thumbnail: "https://img.youtube.com/vi/hFZFjoX2cGg/maxresdefault.jpg",
    channel: "Student Memes",
    views: "1.5M views"
  },
  {
    id: 8,
    title: "Breathing Exercise to Calm Anxiety - 3 Minutes",
    topic: "Mental Health & Wellness",
    description: "Simple but effective breathing technique to quickly calm anxiety and reduce stress during exams or stressful situations.",
    youtubeId: "tEmt1Znux58",
    duration: "3:20",
    thumbnail: "https://img.youtube.com/vi/tEmt1Znux58/maxresdefault.jpg",
    channel: "Anxiety Relief",
    views: "800K views"
  },
  {
    id: 9,
    title: "Baby Animals Being Cute - Pure Joy",
    topic: "Animals & Happiness",
    description: "Adorable baby animals doing cute things. Scientifically proven to boost mood and reduce stress hormones.",
    youtubeId: "AEudVjl_4KM",
    duration: "12:18",
    thumbnail: "https://img.youtube.com/vi/AEudVjl_4KM/maxresdefault.jpg",
    channel: "Cute Animals",
    views: "6.2M views"
  },
  {
    id: 10,
    title: "Study Break Dance Party - Energizing Music",
    topic: "Music & Energy",
    description: "Upbeat, energizing music compilation perfect for a quick dance break to refresh your mind during study sessions.",
    youtubeId: "2vjPBrBU-TM",
    duration: "20:00",
    thumbnail: "https://img.youtube.com/vi/2vjPBrBU-TM/maxresdefault.jpg",
    channel: "Study Music",
    views: "4.8M views"
  }
];

export const anonymousMessages: AnonymousMessage[] = [
  {
    id: 1,
    studentId: 1,
    message: "I'm feeling overwhelmed with the upcoming exams. The pressure is getting too much.",
    date: "2025-10-06 09:30",
  },
  {
    id: 2,
    studentId: 4,
    message: "I can't sleep at night. My anxiety is through the roof.",
    date: "2025-10-06 10:15",
  },
  {
    id: 3,
    studentId: 11,
    message: "Need help managing stress. Feeling burnt out from all the assignments.",
    date: "2025-10-05 14:20",
  },
  {
    id: 4,
    studentId: 16,
    message: "I feel lonely and isolated. It's affecting my studies.",
    date: "2025-10-05 16:45",
  },
  {
    id: 5,
    studentId: 6,
    message: "Time management is my biggest challenge. Can't balance everything.",
    date: "2025-10-04 11:00",
  },
];
