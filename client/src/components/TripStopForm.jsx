import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import DatePicker from './ui/date-picker';
import { useAddTripStop } from '../hooks/use-trip';
import { MapPin, Calendar, Clock, AlertTriangle } from 'lucide-react';
import { findDateOverlaps, formatOverlapMessage } from '../lib/utils';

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

  const [overlapError, setOverlapError] = useState('');
  const { addStop, loading, error } = useAddTripStop();

  // Helper function to format dates for DatePicker input
  const formatDateForInput = (dateInput) => {
    if (!dateInput) return undefined;
    
    try {
      let date;
      if (typeof dateInput === 'string') {
        date = new Date(dateInput);
      } else if (dateInput instanceof Date) {
        date = dateInput;
      } else {
        return undefined;
      }
      
      if (isNaN(date.getTime())) return undefined;
      
      // Return ISO string which can be parsed by DatePicker
      return date.toISOString();
    } catch (error) {
      console.warn('Error formatting date:', error, dateInput);
      return undefined;
    }
  };

  // Helper function to set date to end of day (23:59:59)
  const formatEndOfDay = (dateInput) => {
    if (!dateInput) return undefined;
    
    try {
      let date;
      if (typeof dateInput === 'string') {
        date = new Date(dateInput);
      } else if (dateInput instanceof Date) {
        date = new Date(dateInput);
      } else {
        return undefined;
      }
      
      if (isNaN(date.getTime())) return undefined;
      
      // Set to end of day: 23:59:59.999
      date.setHours(23, 59, 59, 999);
      
      return date.toISOString();
    } catch (error) {
      console.warn('Error formatting end of day:', error, dateInput);
      return undefined;
    }
  };

  // Get properly formatted trip dates
  const tripStartDate = formatDateForInput(trip?.startDate);
  const tripEndDate = formatEndOfDay(trip?.endDate); // Set to end of day

  // Check for date overlaps when dates change
  useEffect(() => {
    if (formData.startDate && formData.endDate && trip?.stops) {
      const overlapResult = findDateOverlaps(
        formData.startDate,
        formData.endDate,
        trip.stops
      );
      
      if (overlapResult.hasOverlap) {
        setOverlapError(formatOverlapMessage(overlapResult.conflictingItems, 'stop'));
      } else {
        setOverlapError('');
      }
    } else {
      setOverlapError('');
    }
  }, [formData.startDate, formData.endDate, trip?.stops]);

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

    // Check for overlaps before submitting
    if (overlapError) {
      return; // Don't submit if there are overlaps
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

        {overlapError && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {overlapError}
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
            tripStartDate={tripStartDate}
            tripEndDate={tripEndDate}
          />

          <DatePicker
            id="endDate"
            name="endDate"
            label="End Date"
            type="date"
            value={formData.endDate}
            onChange={handleChange}
            required
            tripStartDate={tripStartDate}
            tripEndDate={tripEndDate}
            minDate={formData.startDate || tripStartDate}
            maxDate={tripEndDate}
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
            disabled={loading || !formData.stopName.trim() || overlapError}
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
