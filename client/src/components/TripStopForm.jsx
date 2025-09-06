import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useAddTripStop } from '../hooks/use-trip';
import { MapPin, Calendar, Clock } from 'lucide-react';

const TripStopForm = ({ tripId, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    arrivalDate: '',
    departureDate: '',
    order: 1
  });

  const { addStop, loading, error } = useAddTripStop();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.location.trim()) {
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

        {/* Stop Name and Location - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Stop Name *</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Paris, France"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location Details *</Label>
            <Input
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., City center, near Eiffel Tower"
              required
            />
          </div>
        </div>

        {/* Dates and Order - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="arrivalDate">Arrival Date</Label>
            <Input
              id="arrivalDate"
              name="arrivalDate"
              type="date"
              value={formData.arrivalDate}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="departureDate">Departure Date</Label>
            <Input
              id="departureDate"
              name="departureDate"
              type="date"
              value={formData.departureDate}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="order">Stop Order</Label>
            <Input
              id="order"
              name="order"
              type="number"
              min="1"
              value={formData.order}
              onChange={handleChange}
              placeholder="1"
            />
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
            placeholder="What do you plan to do here?"
            rows={2}
          />
          <p className="text-sm text-muted-foreground">
            The order in which you'll visit this stop during your trip
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={loading || !formData.name.trim() || !formData.location.trim()}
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
