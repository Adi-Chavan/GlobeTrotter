import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Trip from '../models/Trip.js';
import TripStop from '../models/Stop.js';

// Load environment variables
dotenv.config();

const addSampleStops = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find all public trips
    const publicTrips = await Trip.find({ isPublic: true });
    console.log(`Found ${publicTrips.length} public trips`);

    for (const trip of publicTrips) {
      // Check if trip already has stops
      const existingStops = await TripStop.find({ tripId: trip._id });
      if (existingStops.length > 0) {
        console.log(`Trip "${trip.title}" already has ${existingStops.length} stops, skipping...`);
        continue;
      }

      // Calculate trip duration to distribute stops
      const tripStart = new Date(trip.startDate);
      const tripEnd = new Date(trip.endDate);
      const tripDuration = Math.ceil((tripEnd - tripStart) / (1000 * 60 * 60 * 24));

      // Generate sample stops based on trip duration
      const sampleStops = [];
      
      if (tripDuration <= 3) {
        // Short trip - 1-2 stops
        sampleStops.push({
          tripId: trip._id,
          order: 1,
          stopName: 'Main Destination',
          startDate: tripStart,
          endDate: tripEnd,
          notes: 'Primary location for this short trip'
        });
      } else if (tripDuration <= 7) {
        // Medium trip - 2-3 stops
        const midDate = new Date(tripStart.getTime() + (tripDuration / 2) * 24 * 60 * 60 * 1000);
        
        sampleStops.push({
          tripId: trip._id,
          order: 1,
          stopName: 'First Stop',
          startDate: tripStart,
          endDate: midDate,
          notes: 'Initial destination'
        });
        
        sampleStops.push({
          tripId: trip._id,
          order: 2,
          stopName: 'Final Destination',
          startDate: midDate,
          endDate: tripEnd,
          notes: 'Main destination'
        });
      } else {
        // Long trip - 3-4 stops
        const daysPerStop = Math.floor(tripDuration / 3);
        
        for (let i = 0; i < 3; i++) {
          const stopStart = new Date(tripStart.getTime() + i * daysPerStop * 24 * 60 * 60 * 1000);
          const stopEnd = i === 2 ? tripEnd : new Date(tripStart.getTime() + (i + 1) * daysPerStop * 24 * 60 * 60 * 1000);
          
          sampleStops.push({
            tripId: trip._id,
            order: i + 1,
            stopName: `Stop ${i + 1}`,
            startDate: stopStart,
            endDate: stopEnd,
            notes: `Stop ${i + 1} of the journey`
          });
        }
      }

      // Insert stops
      await TripStop.insertMany(sampleStops);
      console.log(`Added ${sampleStops.length} stops to trip "${trip.title}"`);
    }

    console.log('Sample stops added successfully!');
  } catch (error) {
    console.error('Error adding sample stops:', error);
  } finally {
    await mongoose.connection.close();
  }
};

addSampleStops();
