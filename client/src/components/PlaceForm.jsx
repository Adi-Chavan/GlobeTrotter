import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import DatePicker from './ui/date-picker';
import { useAddPlace } from '../hooks/use-trip';
import { Building2, MapPin, Clock, Star } from 'lucide-react';

const PlaceForm = ({ tripId, stopId, stop, trip, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    placeName: '', // Changed from 'name' to match new model
    notes: '', // Changed from 'description' to match new model
    address: '',
    startTime: '', // Added startTime field
    endTime: '', // Added endTime field
    location: {
      lat: '',
      lng: ''
    }
  });

  const { addPlace, loading, error } = useAddPlace();

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested location object
    if (name === 'lat' || name === 'lng') {
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          [name]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.placeName.trim() || !formData.startTime || !formData.endTime) {
      return;
    }

    try {
      await addPlace(tripId, stopId, formData);
      onSuccess();
    } catch (err) {
      console.error('Failed to add place:', err);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert>
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Place Name and Address - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="placeName">Place Name *</Label>
            <Input
              id="placeName"
              name="placeName"
              value={formData.placeName}
              onChange={handleChange}
              placeholder="e.g., Eiffel Tower, Local Cafe"
              maxLength={150}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="e.g., Champ de Mars, 5 Av. Anatole France"
              maxLength={300}
            />
          </div>
        </div>

        {/* Start and End Times - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DatePicker
            id="startTime"
            name="startTime"
            label="Start Time"
            type="datetime-local"
            value={formData.startTime}
            onChange={handleChange}
            required
            tripStartDate={trip?.startDate}
            tripEndDate={trip?.endDate}
            minDate={stop?.startDate}
            maxDate={stop?.endDate}
          />

          <DatePicker
            id="endTime"
            name="endTime"
            label="End Time"
            type="datetime-local"
            value={formData.endTime}
            onChange={handleChange}
            required
            tripStartDate={trip?.startDate}
            tripEndDate={trip?.endDate}
            minDate={formData.startTime || stop?.startDate}
            maxDate={stop?.endDate}
          />
        </div>

        {/* Location Coordinates - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="lat">Latitude</Label>
            <Input
              id="lat"
              name="lat"
              type="number"
              step="any"
              min="-90"
              max="90"
              value={formData.location.lat}
              onChange={handleChange}
              placeholder="e.g., 48.8566"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lng">Longitude</Label>
            <Input
              id="lng"
              name="lng"
              type="number"
              step="any"
              min="-180"
              max="180"
              value={formData.location.lng}
              onChange={handleChange}
              placeholder="e.g., 2.3522"
            />
          </div>
        </div>

        {/* Notes - Full Width */}
        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="What makes this place special? Any notes or tips?"
            maxLength={500}
            rows={2}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={loading || !formData.placeName.trim() || !formData.startTime || !formData.endTime}
            className="flex-1"
          >
            {loading ? 'Adding Place...' : 'Add Place'}
          </Button>
          
          <Button
            type="button"
            onClick={onCancel}
            variant="outline"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PlaceForm;
