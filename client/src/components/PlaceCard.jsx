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
  Star, 
  Clock, 
  Edit, 
  Trash2, 
  Plus,
  Activity,
  DollarSign,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useDeletePlace } from '../hooks/use-trip';
import ActivityCard from './ActivityCard';
import ActivityForm from './ActivityForm';

const PlaceCard = ({ place, tripId, stopId, onUpdate }) => {
  const [expanded, setExpanded] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const { deletePlace, loading: deleteLoading } = useDeletePlace();

  const handleDelete = async () => {
    try {
      await deletePlace(tripId, stopId, place._id);
      onUpdate();
    } catch (err) {
      console.error('Failed to delete place:', err);
    }
  };

  const totalActivities = place.activities?.length || 0;
  const totalCost = place.activities?.reduce((total, activity) => total + (activity.cost || 0), 0) || 0;

  const getCategoryColor = (category) => {
    const colors = {
      'Restaurant': 'bg-orange-100 text-orange-800 border-orange-300',
      'Hotel': 'bg-blue-100 text-blue-800 border-blue-300',
      'Attraction': 'bg-purple-100 text-purple-800 border-purple-300',
      'Museum': 'bg-indigo-100 text-indigo-800 border-indigo-300',
      'Park': 'bg-green-100 text-green-800 border-green-300',
      'Shopping': 'bg-pink-100 text-pink-800 border-pink-300',
      'Entertainment': 'bg-red-100 text-red-800 border-red-300',
      'Transportation': 'bg-gray-100 text-gray-800 border-gray-300',
      'Other': 'bg-yellow-100 text-yellow-800 border-yellow-300'
    };
    return colors[category] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const renderStars = (rating) => {
    if (!rating) return null;
    
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />);
    }
    
    if (hasHalfStar) {
      stars.push(<Star key="half" className="w-4 h-4 fill-yellow-200 text-yellow-400" />);
    }
    
    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />);
    }
    
    return (
      <div className="flex items-center gap-1">
        {stars}
        <span className="ml-1 text-sm font-bold text-gray-600">({rating})</span>
      </div>
    );
  };

  return (
    <Card className="border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-gradient-to-r from-blue-50 to-purple-50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-black text-gray-900 mb-2 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-600" />
              {place.name}
            </CardTitle>
            
            {place.address && (
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-bold text-gray-600">{place.address}</span>
              </div>
            )}
            
            {place.description && (
              <p className="text-gray-600 text-sm mb-3">{place.description}</p>
            )}
            
            <div className="flex flex-wrap gap-2 mb-3">
              {place.category && (
                <Badge className={`border-2 font-black text-xs ${getCategoryColor(place.category)}`}>
                  {place.category}
                </Badge>
              )}
              
              {place.visitTime && (
                <Badge className="bg-green-100 text-green-800 border-2 border-green-300 font-black text-xs">
                  <Clock className="w-3 h-3 mr-1" />
                  {place.visitTime}
                </Badge>
              )}
              
              <Badge className="bg-blue-100 text-blue-800 border-2 border-blue-300 font-black text-xs">
                <Activity className="w-3 h-3 mr-1" />
                {totalActivities} {totalActivities === 1 ? 'activity' : 'activities'}
              </Badge>
              
              {totalCost > 0 && (
                <Badge className="bg-yellow-100 text-yellow-800 border-2 border-yellow-300 font-black text-xs">
                  <DollarSign className="w-3 h-3 mr-1" />
                  ${totalCost.toFixed(2)}
                </Badge>
              )}
            </div>
            
            {place.rating && renderStars(place.rating)}
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-1 ml-4">
            <Button
              variant="outline"
              size="sm"
              className="border-2 border-black bg-white hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] p-2"
            >
              <Edit className="w-3 h-3" />
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-2 border-red-500 bg-red-50 hover:bg-red-100 text-red-600 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] p-2"
                  disabled={deleteLoading}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-black text-xl">Delete Place</AlertDialogTitle>
                  <AlertDialogDescription className="font-bold">
                    Are you sure you want to delete "{place.name}"? This will also remove all activities at this place.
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
                    Delete Place
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="border-2 border-black bg-white hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] p-2"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {/* Expandable Activities Section */}
      {expanded && (
        <CardContent className="pt-0">
          <Separator className="mb-3 border-black border-2" />
          
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-md font-black flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-600" />
              Activities
            </h4>
            
            <Dialog open={showAddActivity} onOpenChange={setShowAddActivity}>
              <DialogTrigger asChild>
                <Button 
                  size="sm"
                  className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white font-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all text-xs px-2 py-1"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add Activity
                </Button>
              </DialogTrigger>
              <DialogContent className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white max-w-xl">
                <DialogHeader>
                  <DialogTitle className="text-lg font-black">Add Activity to {place.name}</DialogTitle>
                </DialogHeader>
                <ActivityForm 
                  tripId={tripId}
                  stopId={stopId}
                  placeId={place._id}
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
                className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white font-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all text-xs"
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
