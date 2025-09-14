import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { 
  MapPin, 
  Calendar, 
  Edit, 
  Trash2, 
  Plus,
  Building2,
  DollarSign,
  Clock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import { useDeleteTripStop } from '../hooks/use-trip';
import PlaceCard from './PlaceCard';
import PlaceForm from './PlaceForm';

const TripStopCard = ({ stop, tripId, trip, order, onUpdate }) => {
  const [expanded, setExpanded] = useState(false);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const { deleteStop, loading: deleteLoading } = useDeleteTripStop();

  // Helper function to safely format dates
  const formatDate = (dateString) => {
    if (!dateString) return null;
    
    try {
      const date = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
      if (!isValid(date)) return null;
      return format(date, 'MMM dd, yyyy');
    } catch (error) {
      console.error('Date formatting error:', error);
      return null;
    }
  };

  const handleDelete = async () => {
    try {
      await deleteStop(tripId, stop._id);
      onUpdate();
    } catch (err) {
      console.error('Failed to delete stop:', err);
    }
  };

  const totalPlaces = stop.places?.length || 0;
  const totalActivities = stop.places?.reduce((total, place) => total + (place.activities?.length || 0), 0) || 0;
  const totalCost = stop.places?.reduce((total, place) => {
    return total + (place.activities?.reduce((placeTotal, activity) => {
      const cost = activity.estimatedCostRupees || activity.cost || 0;
      return placeTotal + cost;
    }, 0) || 0);
  }, 0) || 0;

  const getCostColor = (cost) => {
    if (cost === 0) return 'text-gray-600 bg-gray-100 border-gray-300';
    if (cost < 100) return 'text-green-600 bg-green-100 border-green-300';
    if (cost < 500) return 'text-yellow-600 bg-yellow-100 border-yellow-300';
    return 'text-red-600 bg-red-100 border-red-300';
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4 flex-1">            
            <div className="flex-1">
              <CardTitle className="text-xl font-black text-gray-900 mb-2 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-blue-600" />
                {stop.stopName || stop.name}
              </CardTitle>
              
              <p className="text-gray-700 font-bold mb-3">
                {stop.location && typeof stop.location === 'object' && stop.location.lat && stop.location.lng
                  ? `${stop.location.lat}, ${stop.location.lng}`
                  : (typeof stop.location === 'string' ? stop.location : 'Location not specified')}
              </p>
              
              {(stop.notes || stop.description) && (
                <p className="text-gray-600 mb-3">{stop.notes || stop.description}</p>
              )}
              
              {/* Dates */}
              <div className="flex flex-wrap gap-4 mb-3">
                {(stop.startDate || stop.arrivalDate) && formatDate(stop.startDate || stop.arrivalDate) && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-green-600" />
                    <span className="font-bold text-sm">
                      Arrive: {formatDate(stop.startDate || stop.arrivalDate)}
                    </span>
                  </div>
                )}
                {(stop.endDate || stop.departureDate) && formatDate(stop.endDate || stop.departureDate) && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-red-600" />
                    <span className="font-bold text-sm">
                      Depart: {formatDate(stop.endDate || stop.departureDate)}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Stats */}
              <div className="flex flex-wrap gap-3">
                <Badge>
                  <Building2 className="w-4 h-4 mr-1" />
                  {totalPlaces} {totalPlaces === 1 ? 'place' : 'places'}
                </Badge>
                
                <Badge>
                  <Clock className="w-4 h-4 mr-1" />
                  {totalActivities} {totalActivities === 1 ? 'activity' : 'activities'}
                </Badge>
                
                <Badge className={`border-2 font-black ${getCostColor(totalCost)}`}>
                  <DollarSign className="w-4 h-4 mr-1" />
                  ₹{totalCost.toFixed(2)}
                </Badge>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="noShadow"
              className="border-2 bg-red-50"
              size="sm"
            >
              <Edit className="w-4 h-4" />
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="noShadow"
                  size="sm"
                  className="border-2 bg-red-50 hover:bg-red-100 text-red-600"
                  disabled={deleteLoading}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-black text-xl">Delete Stop</AlertDialogTitle>
                  <AlertDialogDescription className="font-bold">
                    Are you sure you want to delete "{stop.stopName || stop.name}"? This action cannot be undone and will remove all places and activities in this stop.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDelete}
                    className="bg-red-500 hover:bg-red-600 text-white"
                  >
                    Delete Stop
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            
            <Button
              variant="reverse"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="bg-white hover:bg-gray-100"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {/* Expandable Places Section */}
      {expanded && (
        <CardContent className="pt-0">
          <Separator className="mb-4 border-black border-1" />
          
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-black flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-600" />
              Places to Visit
            </h3>
            
            <Dialog open={showAddPlace} onOpenChange={setShowAddPlace}>
              <DialogTrigger asChild>
                <Button 
                  size="sm"
                >
                  Add Place
                </Button>
              </DialogTrigger>
              <DialogContent className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-xl font-black">Add Place to {stop.stopName || stop.name}</DialogTitle>
                </DialogHeader>
                <PlaceForm 
                  tripId={tripId}
                  stopId={stop._id}
                  stop={stop}
                  trip={trip}
                  onSuccess={() => {
                    setShowAddPlace(false);
                    onUpdate();
                  }}
                  onCancel={() => setShowAddPlace(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
          
          {/* Places List */}
          {stop.places && stop.places.length > 0 ? (
            <div className="space-y-4">
              {stop.places.map((place) => (
                <PlaceCard 
                  key={place._id} 
                  place={place}
                  tripId={tripId}
                  stopId={stop._id}
                  stop={stop}
                  trip={trip}
                  onUpdate={onUpdate}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded bg-gray-50">
              <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 font-bold mb-3">No places added yet</p>
              <Button 
                onClick={() => setShowAddPlace(true)}
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add First Place
              </Button>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
};

export default TripStopCard;
