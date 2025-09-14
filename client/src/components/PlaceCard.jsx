import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import {
  Building2,
  MapPin,
  Edit,
  Trash2,
  Plus,
  Activity,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Calendar
} from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import { useDeletePlace } from '../hooks/use-trip';
import ActivityCard from './ActivityCard';
import ActivityForm from './ActivityForm';

const PlaceCard = ({ place, tripId, stopId, stop, trip, onUpdate }) => {
  const [expanded, setExpanded] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const { deletePlace, loading: deleteLoading } = useDeletePlace();

  // Helper function to safely format dates
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    try {
      const date = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
      if (!isValid(date)) return '';
      return format(date, 'MMM dd, yyyy HH:mm');
    } catch (error) {
      console.error('Date formatting error:', error);
      return '';
    }
  };

  const handleDelete = async () => {
    try {
      await deletePlace(tripId, stopId, place._id);
      onUpdate();
    } catch (err) {
      console.error('Failed to delete place:', err);
    }
  };

  const totalActivities = place.activities?.length || 0;
  const totalCost = place.activities?.reduce((total, activity) => {
    const cost = activity.estimatedCostRupees || activity.cost || 0;
    return total + cost;
  }, 0) || 0;

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-600" />
              {place.placeName || place.name}
            </CardTitle>

            {place.address && (
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-bold text-gray-600">{place.address}</span>
              </div>
            )}

            {(place.notes || place.description) && (
              <p className="text-gray-600 text-sm mb-3">{place.notes || place.description}</p>
            )}

            <div className="flex flex-wrap gap-4 mb-3">
                {place.startTime && formatDate(place.startTime) && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-green-600" />
                    <span className="font-bold text-sm">
                      Arrive: {formatDate(place.startTime)}
                    </span>
                  </div>
                )}
                {place.endTime && formatDate(place.endTime) && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-red-600" />
                    <span className="font-bold text-sm">
                      Depart: {formatDate(place.endTime)}
                    </span>
                  </div>
                )}
              </div>

            <div className="flex flex-wrap gap-2 mb-3">
              <Badge>
                <Activity className="w-3 h-3 mr-1" />
                {totalActivities} {totalActivities === 1 ? 'activity' : 'activities'}
              </Badge>

              {totalCost > 0 && (
                <Badge className="bg-yellow-100 text-yellow-800 border-2 border-yellow-300 font-black text-xs">
                  <DollarSign className="w-3 h-3 mr-1" />
                  ₹{totalCost.toFixed(2)}
                </Badge>
              )}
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
                  <Trash2 className="w-3 h-3" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-black text-xl">Delete Place</AlertDialogTitle>
                  <AlertDialogDescription className="font-bold">
                    Are you sure you want to delete "{place.placeName || place.name}"? This will also remove all activities at this place.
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
                    Delete Place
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
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Expandable Activities Section */}
      {expanded && (
        <CardContent className="pt-0">
          <Separator className="mb-3 border-black border-1" />

          <div className="flex items-center justify-between mb-3">
            <h4 className="text-md font-black flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-600" />
              Activities
            </h4>

            <Dialog open={showAddActivity} onOpenChange={setShowAddActivity}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                >
                  Add Activity
                </Button>
              </DialogTrigger>
              <DialogContent className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white max-w-xl">
                <DialogHeader>
                  <DialogTitle className="text-lg font-black">Add Activity to {place.placeName || place.name}</DialogTitle>
                </DialogHeader>
                <ActivityForm
                  tripId={tripId}
                  stopId={stopId}
                  placeId={place._id}
                  place={place}
                  stop={stop}
                  trip={trip}
                  onSuccess={() => {
                    setShowAddActivity(false);
                    onUpdate();
                  }}
                  onCancel={() => setShowAddActivity(false)}
                />
              </DialogContent>
            </Dialog>
          </div>

          {/* Activities List */}
          {place.activities && place.activities.length > 0 ? (
            <div className="space-y-2">
              {place.activities.map((activity) => (
                <ActivityCard
                  key={activity._id}
                  activity={activity}
                  tripId={tripId}
                  stopId={stopId}
                  placeId={place._id}
                  onUpdate={onUpdate}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded bg-gray-50">
              <Activity className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 font-bold text-sm mb-2">No activities added yet</p>
              <Button
                onClick={() => setShowAddActivity(true)}
                size="sm"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add First Activity
              </Button>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
};

export default PlaceCard;
