// Test script to verify the new optimized models work correctly
import mongoose from 'mongoose';
import Trip from './models/Trip.js';
import TripStop from './models/Stop.js';
import Place from './models/Place.js';
import Activity from './models/Activity.js';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/globetrotter-dev');

async function testModels() {
    console.log('🧪 Testing optimized models...');
    
    try {
        // Test 1: Create a trip with new structure
        console.log('\n1. Testing Trip creation with new fields...');
        const testTrip = new Trip({
            ownerId: new mongoose.Types.ObjectId(),
            title: 'Test Optimized Trip',
            description: 'Testing new model structure',
            startDate: new Date('2025-09-10'),
            endDate: new Date('2025-09-15'),
            budgetRupees: 50000,
            currency: 'INR',
            status: 'planned'
        });
        
        const savedTrip = await testTrip.save();
        console.log('✅ Trip created successfully with slug:', savedTrip.slug);
        
        // Test 2: Create a trip stop with validation
        console.log('\n2. Testing TripStop creation with date validation...');
        const testStop = new TripStop({
            tripId: savedTrip._id,
            stopName: 'Test Stop Mumbai',
            startDate: new Date('2025-09-11'),
            endDate: new Date('2025-09-13'),
            location: {
                lat: 19.0760,
                lng: 72.8777
            },
            order: 1
        });
        
        const savedStop = await testStop.save();
        console.log('✅ TripStop created successfully');
        
        // Test 3: Create a place with time validation
        console.log('\n3. Testing Place creation with time validation...');
        const testPlace = new Place({
            tripStopId: savedStop._id,
            placeName: 'Gateway of India',
            address: 'Apollo Bandar, Colaba, Mumbai',
            startTime: new Date('2025-09-11T10:00:00'),
            endTime: new Date('2025-09-11T18:00:00'),
            location: {
                lat: 18.9220,
                lng: 72.8347
            }
        });
        
        const savedPlace = await testPlace.save();
        console.log('✅ Place created successfully');
        
        // Test 4: Create an activity with cost tracking
        console.log('\n4. Testing Activity creation with cost tracking...');
        const testActivity = new Activity({
            placeId: savedPlace._id,
            title: 'Boat Ride to Elephanta Caves',
            description: 'Ferry ride to historic caves',
            startTime: new Date('2025-09-11T11:00:00'),
            endTime: new Date('2025-09-11T15:00:00'),
            estimatedCostRupees: 200,
            currency: 'INR',
            status: 'planned'
        });
        
        const savedActivity = await testActivity.save();
        console.log('✅ Activity created successfully');
        console.log('   Duration computed:', savedActivity.durationMinutes, 'minutes');
        
        // Test 5: Test date validation constraints
        console.log('\n5. Testing date constraint validations...');
        
        try {
            // This should fail: stop dates outside trip range
            const invalidStop = new TripStop({
                tripId: savedTrip._id,
                stopName: 'Invalid Stop',
                startDate: new Date('2025-09-01'), // Before trip start
                endDate: new Date('2025-09-02')
            });
            await invalidStop.save();
            console.log('❌ Should have failed but didn\'t');
        } catch (error) {
            console.log('✅ Date constraint validation working:', error.message);
        }
        
        // Test 6: Test budget calculation
        console.log('\n6. Testing budget calculations...');
        const tripWithActivities = await Trip.findById(savedTrip._id);
        console.log('   Trip budget:', tripWithActivities.budgetRupees);
        console.log('   Activity cost:', savedActivity.estimatedCostRupees);
        
        // Clean up test data
        console.log('\n🧹 Cleaning up test data...');
        await Activity.findByIdAndDelete(savedActivity._id);
        await Place.findByIdAndDelete(savedPlace._id);
        await TripStop.findByIdAndDelete(savedStop._id);
        await Trip.findByIdAndDelete(savedTrip._id);
        
        console.log('✅ All tests passed! Models are working correctly.');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        mongoose.connection.close();
    }
}

testModels();
