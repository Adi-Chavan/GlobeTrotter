import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import DatePicker from './ui/date-picker';
import { useAddTripStop } from '../hooks/use-trip';
import { MapPin, Calendar, Clock } from 'lucide-react';

const TripStopForm = ({ tripId, trip, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    stopName: '',
    notes: '', 
    startDate: '', 
    endDate: '', 
    location: {
      lat: '',
      lng: ''
    }
  });

  const { addStop, loading, error } = useAddTripStop();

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
    
    if (!formData.stopName.trim()) {
      return;
    }

    try {
      await addStop(tripId, formData);
      onSuccess();
    } catch (err) {
      console.error('Failed to add stop:', err);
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

        {/* Stop Name and Coordinates - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="stopName">Stop Name *</Label>
            <Input
              id="stopName"
              name="stopName"
              value={formData.stopName}
              onChange={handleChange}
              placeholder="e.g., Paris, France"
              maxLength={100}
              required
            />
          </div>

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

        {/* Start and End Dates - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DatePicker
            id="startDate"
            name="startDate"
            label="Start Date"
            type="date"
            value={formData.startDate}
            onChange={handleChange}
            required
            tripStartDate={trip?.startDate}
            tripEndDate={trip?.endDate}
          />

          <DatePicker
            id="endDate"
            name="endDate"
            label="End Date"
            type="date"
            value={formData.endDate}
            onChange={handleChange}
            required
            tripStartDate={trip?.startDate}
            tripEndDate={trip?.endDate}
            minDate={formData.startDate} // End date should be after start date
          />
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="What do you plan to do here?"
            maxLength={500}
            rows={3}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={loading || !formData.stopName.trim()}
            className="flex-1"
          >
            {loading ? 'Adding Stop...' : 'Add Stop'}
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

export default TripStopForm;
