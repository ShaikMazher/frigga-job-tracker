require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const mongoose = require('mongoose');
const Application = require('./models/Application');

const seedApplications = [
  {
    company: 'Frigga Cloud',
    role: 'Software Development Intern',
    status: 'Assessment',
    deadline: '2026-12-22',
    notes: '72-hour backend and cloud API assessment with Node.js and MongoDB.'
  },
  {
    company: 'Razorpay',
    role: 'Full Stack Engineering Intern',
    status: 'Interview',
    deadline: '2026-12-24',
    notes: 'Technical round focusing on webhook architecture and payment flows.'
  },
  {
    company: 'Zepto',
    role: 'Backend Engineering Intern',
    status: 'Assessment',
    deadline: '2026-12-25',
    notes: 'Quick-commerce logistics algorithm challenge and system design.'
  },
  {
    company: 'Swiggy',
    role: 'Software Engineer Intern',
    status: 'Applied',
    deadline: '2026-12-28',
    notes: 'Applied via campus portal with resume and GitHub portfolio.'
  },
  {
    company: 'PhonePe',
    role: 'Distributed Systems Intern',
    status: 'Applied',
    deadline: '2026-12-30',
    notes: 'Referred by senior engineer alumni from IIT/NIT network.'
  },
  {
    company: 'Atlassian',
    role: 'Cloud Engineering Intern',
    status: 'Interview',
    deadline: '2027-01-05',
    notes: 'System design interview scheduled for early January.'
  },
  {
    company: 'Postman',
    role: 'API Platform Engineering Intern',
    status: 'Offer',
    deadline: '',
    notes: 'Received Summer 2027 stipend offer with relocation support.'
  },
  {
    company: 'Google',
    role: 'STEP Intern',
    status: 'Rejected',
    deadline: '',
    notes: 'Completed online coding rounds; keep code snippets for next cycle.'
  },
  {
    company: 'Microsoft',
    role: 'Software Engineering Intern',
    status: 'Applied',
    deadline: '2027-01-10',
    notes: 'Submitted application through career portal.'
  },
  {
    company: 'Amazon',
    role: 'SDE Intern',
    status: 'Assessment',
    deadline: '2027-01-12',
    notes: 'Online assessment link received: 2 coding problems + work style survey.'
  }
];

async function seedDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    await Application.deleteMany({});
    console.log('Cleared existing applications.');

    const created = await Application.insertMany(seedApplications);
    console.log(`Successfully seeded ${created.length} applications.`);

    await mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seedDB();
