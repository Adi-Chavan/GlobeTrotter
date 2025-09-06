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

const TripStopCard = ({ stop, tripId, order, onUpdate }) => {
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
      return placeTotal + (activity.cost || 0);
    }, 0) || 0);
  }, 0) || 0;

  const getCostColor = (cost) => {
    if (cost === 0) return 'text-gray-600 bg-gray-100 border-gray-300';
    if (cost < 100) return 'text-green-600 bg-green-100 border-green-300';
    if (cost < 500) return 'text-yellow-600 bg-yellow-100 border-yellow-300';
    return 'text-red-600 bg-red-100 border-red-300';
  };

  return (
    <Card className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-gradient-to-r from-yellow-100 to-pink-100 overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4 flex-1">
            {/* Order Badge */}
            <Badge className="bg-purple-200 text-purple-800 border-2 border-purple-400 font-black text-lg px-3 py-1 min-w-[2.5rem] text-center">
              {stop.order}
            </Badge>
            
            <div className="flex-1">
              <CardTitle className="text-xl font-black text-gray-900 mb-2 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-blue-600" />
                {stop.name}
              </CardTitle>
              
              <p className="text-gray-700 font-bold mb-3">{stop.location}</p>
              
              {stop.description && (
                <p className="text-gray-600 mb-3">{stop.description}</p>
              )}
              
              {/* Dates */}
              <div className="flex flex-wrap gap-4 mb-3">
                {stop.arrivalDate && formatDate(stop.arrivalDate) && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-green-600" />
                    <span className="font-bold text-sm">
                      Arrive: {formatDate(stop.arrivalDate)}
                    </span>
                  </div>
                )}
                {stop.departureDate && formatDate(stop.departureDate) && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-red-600" />
                    <span className="font-bold text-sm">
                      Depart: {formatDate(stop.departureDate)}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Stats */}
              <div className="flex flex-wrap gap-3">
                <Badge className="bg-blue-100 text-blue-800 border-2 border-blue-300 font-black">
                  <Building2 className="w-4 h-4 mr-1" />
                  {totalPlaces} {totalPlaces === 1 ? 'place' : 'places'}
                </Badge>
                
                <Badge className="bg-green-100 text-green-800 border-2 border-green-300 font-black">
                  <Clock className="w-4 h-4 mr-1" />
                  {totalActivities} {totalActivities === 1 ? 'activity' : 'activities'}
                </Badge>
                
                <Badge className={`border-2 font-black ${getCostColor(totalCost)}`}>
                  <DollarSign className="w-4 h-4 mr-1" />
                  ${totalCost.toFixed(2)}
                </Badge>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-2 border-black bg-white hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            >
              <Edit className="w-4 h-4" />
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-2 border-red-500 bg-red-50 hover:bg-red-100 text-red-600 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  disabled={deleteLoading}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-black text-xl">Delete Stop</AlertDialogTitle>
                  <AlertDialogDescription className="font-bold">
                    Are you sure you want to delete "{stop.name}"? This action cannot be undone and will remove all places and activities in this stop.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="border-2 border-black bg-white hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-black">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDelete}
                    className="bg-red-500 hover:bg-red-600 text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-black"
                  >
                    Delete Stop
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="border-2 border-black bg-white hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {/* Expandable Places Section */}
      {expanded && (
        <CardContent className="pt-0">
          <Separator className="mb-4 border-black border-2" />
          
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-black flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-600" />
              Places to Visit
            </h3>
            
            <Dialog open={showAddPlace} onOpenChange={setShowAddPlace}>
              <DialogTrigger asChild>
                <Button 
                  size="sm"
                  className="bg-gradient-to-r from-purple-400 to-pink-500 hover:from-purple-500 hover:to-pink-600 text-white font-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Place
                </Button>
              </DialogTrigger>
              <DialogContent className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-xl font-black">Add Place to {stop.name}</DialogTitle>
                </DialogHeader>
                <PlaceForm 
                  tripId={tripId}
                  stopId={stop._id}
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
                className="bg-gradient-to-r from-purple-400 to-pink-500 hover:from-purple-500 hover:to-pink-600 text-white font-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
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
