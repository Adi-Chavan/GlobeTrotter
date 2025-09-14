import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateTrip } from '@/hooks/use-trip';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarIcon, DollarSign, MapPin, Users } from 'lucide-react';

const TripCreateForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', // Changed from 'name' to match new model
    description: '',
    startDate: '',
    endDate: '',
    budgetRupees: '', // Changed from 'budget' to use integer rupees
    currency: 'INR', // Added currency field
    isPublic: false,
    status: 'planned', // Added status field
    tags: [], // Added tags field
    coverPhoto: '' // Added cover photo field
  });
  const [errorMessage, setErrorMessage] = useState('');

  const { mutateAsync: createTrip, isPending } = useCreateTrip();

  const onChange = (e) => {
    const { id, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [id]: type === 'checkbox' ? checked : value
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setErrorMessage('');
      
      // Validate dates
      if (new Date(form.startDate) >= new Date(form.endDate)) {
        setErrorMessage('End date must be after start date');
        return;
      }

      const tripData = {
        ...form,
        budgetRupees: form.budgetRupees ? parseInt(form.budgetRupees) : null, // Parse as integer
        tags: form.tags.filter(tag => tag.trim()) // Filter empty tags
      };

      const newTrip = await createTrip(tripData);
      navigate(`/trips/${newTrip._id}`);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to create trip. Please try again.');
    }
  };

  return (
    <div className="min-h-dvh w-full flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Create New Trip
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {errorMessage}
              </div>
            )}

            {/* Trip Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Trip Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={onChange}
                required
                maxLength={100}
                placeholder="e.g., European Summer Adventure"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={onChange}
                maxLength={1000}
                placeholder="e.g., Exploring historic cities across Europe"
                rows={3}
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={form.startDate}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={form.endDate}
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            {/* Budget and Currency */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="budgetRupees">Budget (Optional)</Label>
                <Input
                  id="budgetRupees"
                  type="number"
                  step="1"
                  min="0"
                  value={form.budgetRupees}
                  onChange={onChange}
                  placeholder="e.g., 50000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <select
                  id="currency"
                  value={form.currency}
                  onChange={onChange}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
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
            </div>

            {/* Cover Photo */}
            <div className="space-y-2">
              <Label htmlFor="coverPhoto">Cover Photo URL (Optional)</Label>
              <Input
                id="coverPhoto"
                type="url"
                value={form.coverPhoto}
                onChange={onChange}
                placeholder="https://example.com/photo.jpg"
              />
            </div>

            {/* Public/Private */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isPublic"
                checked={form.isPublic}
                onChange={onChange}
                className="rounded"
              />
              <Label htmlFor="isPublic" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Make this trip public (others can view it)
              </Label>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/trips/my')}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="flex-1"
              >
                {isPending ? 'Creating...' : 'Create Trip'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default TripCreateForm;
