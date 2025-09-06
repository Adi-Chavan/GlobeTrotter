import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useAddPlace } from '../hooks/use-trip';
import { Building2, MapPin, Clock, Star } from 'lucide-react';

const PlaceForm = ({ tripId, stopId, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    category: '',
    visitTime: '',
    rating: ''
  });

  const { addPlace, loading, error } = useAddPlace();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      return;
    }

    try {
      const placeData = {
        ...formData,
        rating: formData.rating ? parseFloat(formData.rating) : undefined
      };
      
      await addPlace(tripId, stopId, placeData);
      onSuccess();
    } catch (err) {
      console.error('Failed to add place:', err);
    }
  };

  const categories = [
    'Restaurant',
    'Hotel',
    'Attraction',
    'Museum',
    'Park',
    'Shopping',
    'Entertainment',
    'Transportation',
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

        {/* Place Name and Address - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Place Name *</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Eiffel Tower, Local Cafe"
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
            />
          </div>
        </div>

        {/* Category, Visit Time, and Rating - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

          <div className="space-y-2">
            <Label htmlFor="visitTime">Visit Time</Label>
            <Input
              id="visitTime"
              name="visitTime"
              value={formData.visitTime}
              onChange={handleChange}
              placeholder="e.g., 10:00 AM, Evening"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rating">Rating (1-5)</Label>
            <Input
              id="rating"
              name="rating"
              type="number"
              min="1"
              max="5"
              step="0.1"
              value={formData.rating}
              onChange={handleChange}
              placeholder="e.g., 4.5"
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
            placeholder="What makes this place special? Any notes or tips?"
            rows={2}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={loading || !formData.name.trim()}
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
