import mongoose from 'mongoose';
import dotenv from 'dotenv';
import TripStop from '../models/Stop.js';
import Place from '../models/Place.js';
import Activity from '../models/Activity.js';

// Load environment variables
dotenv.config();

const addSamplePlacesAndActivities = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find all stops
    const stops = await TripStop.find();
    console.log(`Found ${stops.length} stops`);

    for (const stop of stops) {
      // Check if stop already has places
      const existingPlaces = await Place.find({ tripStopId: stop._id });
      if (existingPlaces.length > 0) {
        console.log(`Stop "${stop.stopName}" already has ${existingPlaces.length} places, skipping...`);
        continue;
      }

      // Calculate stop duration to distribute places
      const stopStart = new Date(stop.startDate);
      const stopEnd = new Date(stop.endDate);
      const stopDuration = Math.ceil((stopEnd - stopStart) / (1000 * 60 * 60 * 24));

      // Generate sample places based on stop duration
      const samplePlaces = [];
      
      if (stopDuration <= 1) {
        // Day trip - 1-2 places
        const midTime = new Date(stopStart.getTime() + (stopEnd - stopStart) / 2);
        
        samplePlaces.push({
          tripStopId: stop._id,
          placeName: 'Main Attraction',
          address: `Popular destination in ${stop.stopName}`,
          startTime: stopStart,
          endTime: midTime
        });
        
        samplePlaces.push({
          tripStopId: stop._id,
          placeName: 'Local Experience',
          address: `Cultural site in ${stop.stopName}`,
          startTime: midTime,
          endTime: stopEnd
        });
      } else {
        // Multi-day stop - 2-3 places per day
        const placesPerDay = Math.min(3, Math.max(2, Math.floor(stopDuration / 2)));
        const hoursPerPlace = Math.floor((24 * stopDuration) / placesPerDay);
        
        for (let i = 0; i < placesPerDay; i++) {
          const placeStart = new Date(stopStart.getTime() + i * hoursPerPlace * 60 * 60 * 1000);
          const placeEnd = i === placesPerDay - 1 ? stopEnd : new Date(stopStart.getTime() + (i + 1) * hoursPerPlace * 60 * 60 * 1000);
          
          samplePlaces.push({
            tripStopId: stop._id,
            placeName: `Place ${i + 1}`,
            address: `Attraction ${i + 1} in ${stop.stopName}`,
            startTime: placeStart,
            endTime: placeEnd
          });
        }
      }

      // Insert places
      const insertedPlaces = await Place.insertMany(samplePlaces);
      console.log(`Added ${insertedPlaces.length} places to stop "${stop.stopName}"`);

      // Add activities for each place
      for (const place of insertedPlaces) {
        const placeStart = new Date(place.startTime);
        const placeEnd = new Date(place.endTime);
        const placeDuration = (placeEnd - placeStart) / (1000 * 60 * 60); // hours

        const sampleActivities = [];
        
        if (placeDuration <= 4) {
          // Short visit - 1-2 activities
          const midTime = new Date(placeStart.getTime() + (placeEnd - placeStart) / 2);
          
          sampleActivities.push({
            placeId: place._id,
            title: 'Sightseeing',
            description: `Explore and tour ${place.placeName}`,
            startTime: placeStart,
            endTime: midTime,
            estimatedCostRupees: Math.floor(Math.random() * 500) + 100,
            status: 'planned'
          });
          
          sampleActivities.push({
            placeId: place._id,
            title: 'Local Cuisine',
            description: `Try local food near ${place.placeName}`,
            startTime: midTime,
            endTime: placeEnd,
            estimatedCostRupees: Math.floor(Math.random() * 800) + 200,
            status: 'planned'
          });
        } else {
          // Longer visit - 2-4 activities
          const numActivities = Math.min(4, Math.max(2, Math.floor(placeDuration / 2)));
          const minutesPerActivity = Math.floor(((placeEnd - placeStart) / 1000 / 60) / numActivities);
          
          const activityTypes = [
            { title: 'Guided Tour', description: 'Professional guided tour', baseCost: 300 },
            { title: 'Photography', description: 'Capture beautiful moments', baseCost: 100 },
            { title: 'Shopping', description: 'Browse local markets and shops', baseCost: 500 },
            { title: 'Cultural Experience', description: 'Immerse in local culture', baseCost: 400 },
            { title: 'Adventure Activity', description: 'Exciting outdoor experience', baseCost: 800 },
            { title: 'Relaxation', description: 'Unwind and enjoy the atmosphere', baseCost: 200 }
          ];
          
          for (let i = 0; i < numActivities; i++) {
            const activityStart = new Date(placeStart.getTime() + i * minutesPerActivity * 60 * 1000);
            const activityEnd = i === numActivities - 1 ? placeEnd : new Date(placeStart.getTime() + (i + 1) * minutesPerActivity * 60 * 1000);
            const activityType = activityTypes[i % activityTypes.length];
            
            sampleActivities.push({
              placeId: place._id,
              title: activityType.title,
              description: `${activityType.description} at ${place.placeName}`,
              startTime: activityStart,
              endTime: activityEnd,
              estimatedCostRupees: activityType.baseCost + Math.floor(Math.random() * 300),
              status: 'planned'
            });
          }
        }

        // Insert activities
        await Activity.insertMany(sampleActivities);
        console.log(`  Added ${sampleActivities.length} activities to place "${place.placeName}"`);
      }
    }

    console.log('Sample places and activities added successfully!');
  } catch (error) {
    console.error('Error adding sample places and activities:', error);
  } finally {
    await mongoose.connection.close();
  }
};

addSamplePlacesAndActivities();
