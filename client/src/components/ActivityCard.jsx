import React from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { 
  Activity, 
  DollarSign, 
  Clock, 
  Calendar, 
  Edit, 
  Trash2
} from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import { useDeleteActivity } from '../hooks/use-trip';

const ActivityCard = ({ activity, tripId, stopId, placeId, onUpdate }) => {
  const { deleteActivity, loading: deleteLoading } = useDeleteActivity();

  // Safety check for activity object
  if (!activity) {
    console.warn('ActivityCard: No activity provided');
    return null;
  }

  // Helper function to safely format dates
  const formatDateTime = (dateString) => {
    if (!dateString) return null;
    
    try {
      const date = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
      if (!isValid(date)) return null;
      return format(date, 'MMM dd, yyyy HH:mm');
    } catch (error) {
      console.error('Date formatting error:', error);
      return null;
    }
  };

  const handleDelete = async () => {
    try {
      await deleteActivity(tripId, stopId, placeId, activity._id);
      onUpdate();
    } catch (err) {
      console.error('Failed to delete activity:', err);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Sightseeing': 'bg-blue-100 text-blue-800 border-blue-300',
      'Food & Dining': 'bg-orange-100 text-orange-800 border-orange-300',
      'Shopping': 'bg-pink-100 text-pink-800 border-pink-300',
      'Entertainment': 'bg-purple-100 text-purple-800 border-purple-300',
      'Adventure': 'bg-red-100 text-red-800 border-red-300',
      'Culture': 'bg-indigo-100 text-indigo-800 border-indigo-300',
      'Relaxation': 'bg-green-100 text-green-800 border-green-300',
      'Transportation': 'bg-gray-100 text-gray-800 border-gray-300',
      'Accommodation': 'bg-blue-100 text-blue-800 border-blue-300',
      'Other': 'bg-yellow-100 text-yellow-800 border-yellow-300'
    };
    return colors[category] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getCostColor = (cost) => {
    const numericCost = Number(cost) || 0;
    if (numericCost === 0) return 'bg-gray-100 text-gray-600 border-gray-300';
    if (numericCost < 25) return 'bg-green-100 text-green-700 border-green-300';
    if (numericCost < 100) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    return 'bg-red-100 text-red-700 border-red-300';
  };

  return (
    <Card className="bg-gradient-to-r from-green-50 to-blue-50">
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h5 className="font-black text-gray-900 mb-2 flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-600" />
              {activity.title || activity.name}
            </h5>
            
            {activity.description && (
              <p className="text-gray-600 text-sm mb-2">{activity.description}</p>
            )}
            
            <div className="flex flex-wrap gap-1 mb-2">
              {activity.category && (
                <Badge className={`border-2 font-black text-xs ${getCategoryColor(activity.category)}`}>
                  {activity.category}
                </Badge>
              )}
              
              {(activity.estimatedCostRupees !== undefined && activity.estimatedCostRupees !== null) || 
               (activity.cost !== undefined && activity.cost !== null) ? (
                <Badge className={`border-2 font-black text-xs ${getCostColor((activity.estimatedCostRupees || activity.cost) || 0)}`}>
                  <DollarSign className="w-3 h-3 mr-1" />
                  ₹{(Number((activity.estimatedCostRupees || activity.cost) || 0)).toFixed(2)}
                </Badge>
              ) : null}
              
              {activity.duration && (
                <Badge className="bg-blue-100 text-blue-700 border-2 border-blue-300 font-black text-xs">
                  <Clock className="w-3 h-3 mr-1" />
                  {activity.duration}
                </Badge>
              )}
            </div>
            
            {(activity.startTime || activity.scheduledTime) && formatDateTime(activity.startTime || activity.scheduledTime) && (
              <div className="flex items-center gap-1 text-xs font-bold text-gray-600">
                <Calendar className="w-3 h-3" />
                <span>{formatDateTime(activity.startTime || activity.scheduledTime)}</span>
              </div>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-1 ml-2">
            <Button
              variant="noShadow"
              size="sm"
              className="bg-white"
            >
              <Edit className="w-3 h-3" />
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
              <AlertDialogContent className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-black text-lg">Delete Activity</AlertDialogTitle>
                  <AlertDialogDescription className="font-bold">
                    Are you sure you want to delete "{activity.title || activity.name}"? This action cannot be undone.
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
                    Delete Activity
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivityCard;
