import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTripById, useTripStops } from '../hooks/use-trip';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { 
  ArrowLeft, 
  Plus, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Edit, 
  Trash2,
  Clock,
  Users,
  Globe,
  Lock
} from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import TripStopForm from './TripStopForm';
import TripStopCard from './TripStopCard';

const TripDetailView = () => {
  const { tripId } = useParams();
  const { trip, loading: tripLoading, error: tripError } = useTripById(tripId);
  const { stops, loading: stopsLoading, refetch: refetchStops } = useTripStops(tripId);
  const [showAddStop, setShowAddStop] = useState(false);

  // Helper function to safely format budget with new budgetRupees field
  const formatBudget = (budget, budgetRupees) => {
    // Handle new budgetRupees field first
    if (budgetRupees !== undefined && budgetRupees !== null) {
      return `₹${budgetRupees.toFixed(2)}`;
    }
    
    // Fallback to old budget field for backward compatibility
    if (!budget || budget === null || budget === undefined) return 'Not set';
    
    // Handle MongoDB Decimal128 format
    let budgetValue;
    if (typeof budget === 'object' && budget.$numberDecimal) {
      budgetValue = parseFloat(budget.$numberDecimal);
    } else {
      budgetValue = parseFloat(budget.toString());
    }
    
    if (isNaN(budgetValue)) return 'Not set';
    return `$${budgetValue.toFixed(2)}`;
  };

  // Helper function to safely format dates
  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    
    try {
      const date = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
      if (!isValid(date)) return 'Invalid date';
      return format(date, 'MMM dd, yyyy');
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'Invalid date';
    }
  };

  if (tripLoading) {
    return (
      <div className="min-h-screen p-6">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="h-32 bg-gray-200 rounded mb-6"></div>
            <div className="space-y-4">
              <div className="h-24 bg-gray-200 rounded"></div>
              <div className="h-24 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tripError || !trip) {
    return (
      <div className="min-h-screen p-6">
        <div className="max-w-6xl mx-auto">
          <Alert>
            <AlertDescription>
              {tripError || 'Trip not found'}
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Helper function to calculate total budget spent with new cost structure
  const calculateTotalSpent = () => {
    let total = 0;
    stops?.forEach(stop => {
      stop.places?.forEach(place => {
        place.activities?.forEach(activity => {
          // Use new estimatedCostRupees field first, fallback to cost for backward compatibility
          const cost = activity.estimatedCostRupees || activity.cost;
          if (cost) {
            total += parseFloat(cost);
          }
        });
      });
    });
    return total;
  };

  // Helper function to calculate trip duration safely
  const getTripDuration = () => {
    if (!trip?.startDate || !trip?.endDate) return 'Duration not specified';
    
    try {
      const startDate = typeof trip.startDate === 'string' ? parseISO(trip.startDate) : new Date(trip.startDate);
      const endDate = typeof trip.endDate === 'string' ? parseISO(trip.endDate) : new Date(trip.endDate);
      
      if (!isValid(startDate) || !isValid(endDate)) return 'Invalid dates';
      
      const diffTime = endDate - startDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return `${diffDays} days`;
    } catch (error) {
      console.error('Duration calculation error:', error);
      return 'Duration calculation error';
    }
  };

  const handleStopAdded = () => {
    setShowAddStop(false);
    refetchStops();
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link 
            to="/trips/my"
            className="p-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors rounded-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Trip Details</h1>
        </div>

        {/* Trip Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl mb-2">{trip.title || trip.name}</CardTitle>
                {trip.description && (
                  <p className="text-muted-foreground">{trip.description}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="flex items-center gap-1">
                  {trip.isPublic ? (
                    <>
                      <Globe className="w-3 h-3" />
                      Public
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" />
                      Private
                    </>
                  )}
                </Badge>
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Trip
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Dates */}
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Dates</p>
                  <p className="font-medium">
                    {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                  </p>
                </div>
              </div>

              {/* Duration */}
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">{getTripDuration()}</p>
                </div>
              </div>

              {/* Budget */}
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="font-medium">
                    {formatBudget(trip.budget, trip.budgetRupees)}
                  </p>
                  {(trip.budget || trip.budgetRupees) && formatBudget(trip.budget, trip.budgetRupees) !== 'Not set' && (
                    <p className="text-sm text-muted-foreground">
                      Spent: {trip.budgetRupees ? '₹' : '$'}{calculateTotalSpent().toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stops Section */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Trip Stops</h2>
          <Dialog open={showAddStop} onOpenChange={setShowAddStop}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Stop
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Add New Stop</DialogTitle>
              </DialogHeader>
              <TripStopForm
                tripId={tripId}
                trip={{...trip, stops: stops}}
                onSuccess={handleStopAdded}
                onCancel={() => setShowAddStop(false)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Stops List */}
        {stopsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : stops && stops.length > 0 ? (
          <div className="space-y-6">
            {stops.map((stop, index) => (
              <TripStopCard
                key={stop._id}
                stop={stop}
                tripId={tripId}
                trip={trip}
                index={index}
                onUpdate={refetchStops}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No stops yet</h3>
              <p className="text-muted-foreground mb-4">
                Start planning your trip by adding your first stop
              </p>
              <Button onClick={() => setShowAddStop(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Stop
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TripDetailView;