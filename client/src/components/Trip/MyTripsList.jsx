import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMyTrips, useDeleteTrip } from '@/hooks/use-trip';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  ArrowRight 
} from 'lucide-react';

const MyTripsList = () => {
  const navigate = useNavigate();
  const { data: trips, isPending, error, refetch } = useMyTrips();
  const { mutateAsync: deleteTrip, isPending: isDeleting } = useDeleteTrip();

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

  const formatBudget = (budget) => {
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

  // Updated to use real spent amount from backend
  const formatBudgetWithSpent = (budget, spent) => {
    const budgetText = formatBudget(budget);
    if (budgetText === 'No budget set') return budgetText;
    
    const spentValue = spent || 0;
    const budgetValue = parseFloat(budgetText.replace(/[$,]/g, '')) || 0;
    const remaining = budgetValue - spentValue;
    
    return `${budgetText} (Spent: $${spentValue.toFixed(2)}, Remaining: $${remaining.toFixed(2)})`;
  };

  const calculateDuration = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;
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
        <Card className="border-4 border-black shadow-[8px_8px_0px_0px_#000000] text-center py-12">
          <CardContent>
            <MapPin className="size-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-2xl font-bold mb-2">No trips yet!</h3>
            <p className="text-lg text-muted-foreground mb-6">
              Start planning your next adventure by creating your first trip.
            </p>
            <Button
              onClick={() => navigate('/trips/new')}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-lg font-bold py-4 px-8 border-4 border-black shadow-[4px_4px_0px_0px_#000000]"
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
            className="border-4 border-black shadow-[4px_4px_0px_0px_#000000] hover:shadow-[6px_6px_0px_0px_#000000] transition-all"
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl font-bold line-clamp-2">
                  {trip.name}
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
                <span className="font-medium">{formatBudgetWithSpent(trip.budget, trip.totalSpent)}</span>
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
