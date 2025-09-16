import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import DatePicker from './ui/date-picker';
import { useAddActivity } from '../hooks/use-trip';
import { Activity, DollarSign, Clock, Calendar, AlertTriangle } from 'lucide-react';
import { findTimeOverlaps, formatOverlapMessage } from '../lib/utils';

const ActivityForm = ({ tripId, stopId, placeId, place, stop, trip, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '', 
    description: '',
    startTime: '', 
    endTime: '', 
    estimatedCostRupees: '', 
    currency: 'INR',
    status: 'planned',
    category: '',
    duration: '' // Will be computed automatically
  });

  const [overlapError, setOverlapError] = useState('');
  const { addActivity, loading, error } = useAddActivity();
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

  // Get properly formatted place dates
  const placeStartTime = formatDateForInput(place?.startTime);
  const placeEndTime = formatEndOfDay(place?.endTime); // Set to end of day

  // Check for time overlaps when start/end times change
  useEffect(() => {
    if (formData.startTime && formData.endTime && place?.activities) {
      const overlapResult = findTimeOverlaps(
        formData.startTime,
        formData.endTime,
        place.activities
      );
      
      if (overlapResult.hasOverlap) {
        setOverlapError(formatOverlapMessage(overlapResult.conflictingItems, 'activity'));
      } else {
        setOverlapError('');
      }
    } else {
      setOverlapError('');
    }
  }, [formData.startTime, formData.endTime, place?.activities]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.startTime || !formData.endTime) {
      return;
    }

    // Check for overlaps before submitting
    if (overlapError) {
      return; // Don't submit if there are overlaps
    }

    try {
      const activityData = {
        ...formData,
        estimatedCostRupees: formData.estimatedCostRupees ? parseInt(formData.estimatedCostRupees) : 0
      };
      
      await addActivity(tripId, stopId, placeId, activityData);
      onSuccess();
    } catch (err) {
      console.error('Failed to add activity:', err);
    }
  };

  const categories = [
    'Sightseeing',
    'Food & Dining',
    'Shopping',
    'Entertainment',
    'Adventure',
    'Culture',
    'Relaxation',
    'Transportation',
    'Accommodation',
    'Other'
  ];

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

        {/* Activity Title and Category - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="title">Activity Title *</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Visit gift shop, Take photos"
              maxLength={150}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 rounded-md"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Start and End Times - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="startTime">Start Time *</Label>
            <DatePicker
              id="startTime"
              name="startTime"
              value={formData.startTime}
              onChange={(e) => handleChange(e)}
              type="datetime-local"
              required={true}
              minDate={placeStartTime}
              maxDate={placeEndTime}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="endTime">End Time *</Label>
            <DatePicker
              id="endTime"
              name="endTime"
              value={formData.endTime}
              onChange={(e) => handleChange(e)}
              type="datetime-local"
              required={true}
              minDate={formData.startTime || placeStartTime}
              maxDate={placeEndTime}
            />
          </div>
        </div>

        {/* Cost, Currency, and Status - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="estimatedCostRupees">Estimated Cost</Label>
            <Input
              id="estimatedCostRupees"
              name="estimatedCostRupees"
              type="number"
              min="0"
              step="1"
              value={formData.estimatedCostRupees}
              onChange={handleChange}
              placeholder="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>
            <select
              id="currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              className="w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 rounded-md"
            >
              <option value="INR">₹ INR</option>
              <option value="USD">$ USD</option>
              <option value="EUR">€ EUR</option>
              <option value="GBP">£ GBP</option>
              <option value="JPY">¥ JPY</option>
              <option value="CAD">C$ CAD</option>
              <option value="AUD">A$ AUD</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 rounded-md"
            >
              <option value="planned">Planned</option>
              <option value="done">Done</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Description - Full Width */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Any notes or details about this activity..."
            maxLength={1000}
            rows={2}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={loading || !formData.title.trim() || !formData.startTime || !formData.endTime || overlapError}
            className="flex-1"
          >
            {loading ? 'Adding...' : 'Add Activity'}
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

export default ActivityForm;
