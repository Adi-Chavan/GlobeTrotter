import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMyTrips, useDeleteTrip } from '@/hooks/use-trip';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { 
  MapPin, 
  Plus, 
  Calendar, 
  DollarSign, 
  Users, 
  Eye, 
  EyeOff, 
  Edit, 
  Trash2,
  ArrowRight,
  ArrowLeft,
  TrendingUp
} from 'lucide-react';
import TripVisualizer from './TripVisualizer';

const MyTripsList = () => {
  const navigate = useNavigate();
  const { data: trips, isPending, error, refetch } = useMyTrips();
  const { mutateAsync: deleteTrip, isPending: isDeleting } = useDeleteTrip();
  const [selectedTrip, setSelectedTrip] = useState(null);

  useEffect(() => {
    refetch();
  }, []);

  useEffect(() => {
    refetch();
  }, []);

  const handleDeleteTrip = async (tripId) => {
    try {
      await deleteTrip(tripId);
      refetch(); // Refresh the list
    } catch (err) {
      console.error('Failed to delete trip:', err);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatBudget = (budget, budgetRupees) => {
    // Handle new budgetRupees field first
    if (budgetRupees !== undefined && budgetRupees !== null) {
      return `₹${budgetRupees.toLocaleString()}`;
    }
    
    // Fallback to old budget field for backward compatibility
    if (!budget || budget === null || budget === undefined) return 'No budget set';
    
    // Handle MongoDB Decimal128 format
    let budgetValue;
    if (typeof budget === 'object' && budget.$numberDecimal) {
      budgetValue = parseFloat(budget.$numberDecimal);
    } else {
      budgetValue = parseFloat(budget.toString());
    }
    
    if (isNaN(budgetValue)) return 'No budget set';
    return `$${budgetValue.toLocaleString()}`;
  };

  // Updated to use real spent amount from backend with new currency format
  const formatBudgetWithSpent = (budget, budgetRupees, spent) => {
    const budgetText = formatBudget(budget, budgetRupees);
    if (budgetText === 'No budget set') return budgetText;
    
    const spentValue = spent || 0;
    
    // Extract budget value to calculate remaining
    let budgetValue = 0;
    if (budgetRupees !== undefined && budgetRupees !== null) {
      budgetValue = budgetRupees;
    } else if (budgetText.includes('₹')) {
      budgetValue = parseFloat(budgetText.replace(/[₹,]/g, '')) || 0;
    } else {
      budgetValue = parseFloat(budgetText.replace(/[$,]/g, '')) || 0;
    }
    
    const remaining = budgetValue - spentValue;
    
    // Use the same currency symbol as budget
    const currencySymbol = budgetText.includes('₹') ? '₹' : '$';
    
    return `${budgetText} (Spent: ${currencySymbol}${spentValue.toFixed(2)}, Remaining: ${currencySymbol}${remaining.toFixed(2)})`;
  };

  const calculateDuration = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;
  };

  const handleViewVisualization = (trip) => {
    setSelectedTrip(trip);
  };

  const handleBackToTrips = () => {
    setSelectedTrip(null);
  };

  if (isPending) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="text-xl font-bold">Loading your trips...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-red-600">
          <div className="text-xl font-bold">Failed to load trips</div>
          <p>{error.message}</p>
        </div>
      </div>
    );
  }

  // Show trip visualization if a trip is selected
  if (selectedTrip) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={handleBackToTrips}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to My Trips
          </Button>
        </div>
        
        <TripVisualizer 
          trip={{
            title: selectedTrip.title,
            startDate: selectedTrip.startDate,
            endDate: selectedTrip.endDate,
            budget: selectedTrip.budgetRupees || 0,
            totalEstimatedCost: selectedTrip.totalEstimatedCost || 0
          }}
          stops={selectedTrip.stops || []}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <MapPin className="size-8" />
            My Trips
          </h1>
          <p className="text-lg text-muted-foreground mt-2">
            {trips.length} trip{trips.length !== 1 ? 's' : ''} planned
          </p>
        </div>
        <Button
          onClick={() => navigate('/trips/new')}
        >
          <Plus className="size-5 mr-2" />
          Create New Trip
        </Button>
      </div>

      {/* Empty State */}
      {trips.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <MapPin className="size-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-2xl font-bold mb-2">No trips yet!</h3>
            <p className="text-lg text-muted-foreground mb-6">
              Start planning your next adventure by creating your first trip.
            </p>
            <Button
              onClick={() => navigate('/trips/new')}
              className="text-lg font-bold py-4 px-8"
            >
              <Plus className="size-5 mr-2" />
              Create Your First Trip
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Trips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trips.map((trip) => (
          <Card 
            key={trip._id} 
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl font-bold line-clamp-2">
                  {trip.title}
                </CardTitle>
                <div className="flex items-center gap-1">
                  {trip.isPublic ? (
                    <Eye className="size-4 text-green-600" />
                  ) : (
                    <EyeOff className="size-4 text-gray-400" />
                  )}
                </div>
              </div>
              {trip.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {trip.description}
                </p>
              )}
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Date Range */}
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="size-4" />
                <span className="font-medium">
                  {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                </span>
              </div>

              {/* Duration */}
              <div className="text-sm text-muted-foreground">
                Duration: {calculateDuration(trip.startDate, trip.endDate)}
              </div>

              {/* Budget */}
              <div className="flex items-center gap-2 text-sm">
                <DollarSign className="size-4" />
                <span className="font-medium">{formatBudgetWithSpent(trip.budget, trip.budgetRupees, trip.totalSpent)}</span>
              </div>

              {/* Visibility Badge */}
              <div className="flex items-center gap-2">
                <Badge 
                  variant={trip.isPublic ? "default" : "secondary"}
                  className="font-bold border-2 border-black"
                >
                  <Users className="size-3 mr-1" />
                  {trip.isPublic ? 'Public' : 'Private'}
                </Badge>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button
                  asChild
                  className="flex-1 border-2 border-black font-bold hover:bg-gray-100"
                  variant="outline"
                >
                  <Link to={`/trips/${trip._id}`}>
                    View Details
                    <ArrowRight className="size-4 ml-2" />
                  </Link>
                </Button>
                
                <Button
                  onClick={() => handleViewVisualization(trip)}
                  size="sm"
                  variant="outline"
                  className="border-2 border-blue-500 text-blue-500 hover:bg-blue-50"
                  title="View Trip Visualization"
                >
                  <TrendingUp className="size-4" />
                </Button>
                
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="border-2 border-black"
                >
                  <Link to={`/trips/${trip._id}/edit`}>
                    <Edit className="size-4" />
                  </Link>
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-2 border-red-500 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="border-4 border-black">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-xl font-bold">
                        Delete Trip
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-lg">
                        Are you sure you want to delete "{trip.name}"? 
                        This action cannot be undone and will delete all stops, places, and activities.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="border-2 border-black font-bold">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteTrip(trip._id)}
                        disabled={isDeleting}
                        className="bg-red-500 text-white border-2 border-black font-bold hover:bg-red-600"
                      >
                        {isDeleting ? 'Deleting...' : 'Delete Trip'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MyTripsList;
