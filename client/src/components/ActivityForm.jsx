import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import DatePicker from './ui/date-picker';
import { useAddActivity } from '../hooks/use-trip';
import { Activity, DollarSign, Clock, Calendar } from 'lucide-react';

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

  // Helper function to safely format dates for input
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

  // Get properly formatted place dates
  const placeStartTime = formatDateForInput(place?.startTime);
  const placeEndTime = formatDateForInput(place?.endTime);

  const { addActivity, loading, error } = useAddActivity();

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
            disabled={loading || !formData.title.trim() || !formData.startTime || !formData.endTime}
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
