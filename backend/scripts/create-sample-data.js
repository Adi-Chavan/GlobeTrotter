import mongoose from 'mongoose';
import Trip from '../models/Trip.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/globetrotter';

const createSampleData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create sample users
    const users = [
      {
        name: 'Raj Patel',
        email: 'raj@example.com',
        passwordHash: 'password123',
        phoneNumber: '+919876543210',
        city: 'Mumbai',
        country: 'India'
      },
      {
        name: 'Priya Sharma',
        email: 'priya@example.com',
        passwordHash: 'password123',
        phoneNumber: '+919876543211',
        city: 'Delhi',
        country: 'India'
      },
      {
        name: 'Arjun Singh',
        email: 'arjun@example.com',
        passwordHash: 'password123',
        phoneNumber: '+919876543212',
        city: 'Bangalore',
        country: 'India'
      }
    ];

    // Check if users already exist
    const existingUsers = await User.find({ email: { $in: users.map(u => u.email) } });
    const createdUsers = [];

    for (const userData of users) {
      const existingUser = existingUsers.find(u => u.email === userData.email);
      if (existingUser) {
        createdUsers.push(existingUser);
        console.log(`User ${userData.email} already exists`);
      } else {
        const newUser = new User(userData);
        await newUser.save();
        createdUsers.push(newUser);
        console.log(`Created user: ${userData.email}`);
      }
    }

    // Create sample trips
    const trips = [
      {
        title: 'Amazing Kerala Backwaters',
        description: 'Exploring the serene backwaters of Alleppey and Kumarakom with traditional houseboat stays and authentic Kerala cuisine.',
        startDate: new Date('2025-10-15'),
        endDate: new Date('2025-10-20'),
        budgetRupees: 25000,
        status: 'planned',
        tags: ['nature', 'relaxation', 'kerala', 'backwaters'],
        isPublic: true,
        ownerId: createdUsers[0]._id,
        coverPhoto: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=600&h=400&fit=crop'
      },
      {
        title: 'Himalayan Adventure Trek',
        description: 'Epic trekking adventure through the beautiful Himalayas with stunning mountain views and camping under the stars.',
        startDate: new Date('2025-11-01'),
        endDate: new Date('2025-11-10'),
        budgetRupees: 45000,
        status: 'confirmed',
        tags: ['adventure', 'trekking', 'mountains', 'himalayas'],
        isPublic: true,
        ownerId: createdUsers[1]._id,
        coverPhoto: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop'
      },
      {
        title: 'Goa Beach Retreat',
        description: 'Relaxing beach vacation with family and friends, featuring water sports, beach parties, and Portuguese cuisine.',
        startDate: new Date('2025-12-20'),
        endDate: new Date('2025-12-25'),
        budgetRupees: 15000,
        status: 'planned',
        tags: ['beach', 'family', 'goa', 'relaxation'],
        isPublic: true,
        ownerId: createdUsers[2]._id,
        coverPhoto: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=600&h=400&fit=crop'
      },
      {
        title: 'Rajasthan Royal Heritage Tour',
        description: 'Discover the royal heritage of Rajasthan with visits to magnificent palaces, forts, and desert safaris.',
        startDate: new Date('2025-09-15'),
        endDate: new Date('2025-09-25'),
        budgetRupees: 55000,
        status: 'completed',
        tags: ['heritage', 'culture', 'rajasthan', 'royal'],
        isPublic: true,
        ownerId: createdUsers[0]._id,
        coverPhoto: 'https://images.unsplash.com/photo-1519856218215-bbe3b2ca7e23?w=600&h=400&fit=crop'
      },
      {
        title: 'South India Temple Trail',
        description: 'Spiritual journey through ancient temples of Tamil Nadu and Karnataka with cultural immersion.',
        startDate: new Date('2025-08-10'),
        endDate: new Date('2025-08-18'),
        budgetRupees: 20000,
        status: 'completed',
        tags: ['spiritual', 'temples', 'culture', 'south-india'],
        isPublic: true,
        ownerId: createdUsers[1]._id,
        coverPhoto: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=600&h=400&fit=crop'
      },
      {
        title: 'Mumbai Street Food Adventure',
        description: 'Culinary exploration of Mumbai\'s best street food with local guides and hidden gems.',
        startDate: new Date('2025-11-15'),
        endDate: new Date('2025-11-17'),
        budgetRupees: 8000,
        status: 'planned',
        tags: ['food', 'mumbai', 'street-food', 'culture'],
        isPublic: true,
        ownerId: createdUsers[2]._id,
        coverPhoto: 'https://images.unsplash.com/photo-1558717122-2b4c6c94c7bc?w=600&h=400&fit=crop'
      }
    ];

    // Check if trips already exist and create new ones
    for (const tripData of trips) {
      const existingTrip = await Trip.findOne({ title: tripData.title });
      if (existingTrip) {
        console.log(`Trip "${tripData.title}" already exists`);
      } else {
        const newTrip = new Trip(tripData);
        await newTrip.save();
        console.log(`Created trip: ${tripData.title}`);
      }
    }

    console.log('Sample data creation completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error creating sample data:', error);
    process.exit(1);
  }
};

createSampleData();
