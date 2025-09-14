import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Calendar, 
  MapPin, 
  DollarSign, 
  Clock,
  TrendingUp,
  AlertTriangle,
  Building2,
  Activity as ActivityIcon,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

const TripVisualizer = ({ 
  trip = {}, 
  stops = [] 
}) => {
  // State for expanding/collapsing stop details
  const [expandedStops, setExpandedStops] = React.useState({});
  const [expandedPlaces, setExpandedPlaces] = React.useState({});

  const toggleStopExpansion = (stopId) => {
    setExpandedStops(prev => ({
      ...prev,
      [stopId]: !prev[stopId]
    }));
  };

  const togglePlaceExpansion = (placeId) => {
    setExpandedPlaces(prev => ({
      ...prev,
      [placeId]: !prev[placeId]
    }));
  };

  // Extract trip details with defaults
  const {
    title = 'Untitled Trip',
    startDate,
    endDate,
    budget = 0,
    totalEstimatedCost = 0
  } = trip;

  // Calculate trip duration in days
  const calculateDuration = (start, end) => {
    if (!start || !end) return 0;
    const startDateTime = new Date(start);
    const endDateTime = new Date(end);
    return Math.ceil((endDateTime - startDateTime) / (1000 * 60 * 60 * 24));
  };

  // Calculate stop duration in days
  const calculateStopDuration = (stop) => {
    return calculateDuration(stop.startDate, stop.endDate);
  };

  // Calculate activity costs for a place
  const calculatePlaceCost = (place) => {
    if (!place.activities) return 0;
    return place.activities.reduce((total, activity) => total + (activity.estimatedCost || 0), 0);
  };

  // Calculate total cost for a stop (all places and activities)
  const calculateStopCost = (stop) => {
    if (!stop.places) return 0;
    return stop.places.reduce((total, place) => total + calculatePlaceCost(place), 0);
  };

  // Calculate total estimated cost from all activities
  const calculateTotalEstimatedCost = () => {
    return stops.reduce((total, stop) => total + calculateStopCost(stop), 0);
  };

  const tripDuration = calculateDuration(startDate, endDate);
  const actualEstimatedCost = calculateTotalEstimatedCost();
  const finalEstimatedCost = actualEstimatedCost || totalEstimatedCost || 0;
  const budgetUtilization = budget > 0 ? (finalEstimatedCost / budget) * 100 : 0;

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    return `₹${amount?.toLocaleString() || '0'}`;
  };

  // Calculate timeline position for each stop
  const getTimelinePosition = (stop) => {
    if (!startDate || !stop.startDate) return { left: 0, width: 100 };
    
    const tripStart = new Date(startDate);
    const tripEnd = new Date(endDate);
    const stopStart = new Date(stop.startDate);
    const stopEnd = new Date(stop.endDate || stop.startDate);
    
    const totalDuration = tripEnd - tripStart;
    const stopStartOffset = stopStart - tripStart;
    const stopDuration = stopEnd - stopStart;
    
    const leftPercent = totalDuration > 0 ? (stopStartOffset / totalDuration) * 100 : 0;
    const widthPercent = totalDuration > 0 ? Math.max((stopDuration / totalDuration) * 100, 2) : 2;
    
    return {
      left: Math.max(0, Math.min(98, leftPercent)),
      width: Math.max(2, Math.min(100 - leftPercent, widthPercent))
    };
  };

  // Get budget status color
  const getBudgetStatusColor = () => {
    if (budgetUtilization <= 75) return 'bg-green-500';
    if (budgetUtilization <= 90) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Get budget status text
  const getBudgetStatus = () => {
    if (budgetUtilization <= 75) return 'Within Budget';
    if (budgetUtilization <= 90) return 'Near Budget Limit';
    return 'Over Budget';
  };

  return (
    <div className="space-y-6">
      {/* Trip Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            {title}
          </CardTitle>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(startDate)} - {formatDate(endDate)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{tripDuration} {tripDuration === 1 ? 'day' : 'days'}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{stops.length} {stops.length === 1 ? 'stop' : 'stops'}</span>
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              <span className="font-semibold text-blue-600">{formatCurrency(finalEstimatedCost)} estimated</span>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Budget Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Budget Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Budget Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-800">{formatCurrency(budget)}</div>
              <div className="text-sm text-gray-600">Total Budget</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-800">{formatCurrency(finalEstimatedCost)}</div>
              <div className="text-sm text-gray-600">Estimated Cost</div>
              <div className="text-xs text-gray-500">From Activities</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className={`text-2xl font-bold ${budget - finalEstimatedCost >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(budget - finalEstimatedCost)}
              </div>
              <div className="text-sm text-gray-600">
                {budget - finalEstimatedCost >= 0 ? 'Remaining' : 'Over Budget'}
              </div>
            </div>
          </div>

          {/* Budget Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Budget Utilization</span>
              <div className="flex items-center gap-2">
                {budgetUtilization > 100 && (
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                )}
                <Badge 
                  className={`${getBudgetStatusColor()} text-white text-xs`}
                >
                  {getBudgetStatus()}
                </Badge>
                <span className="text-sm font-bold">{budgetUtilization.toFixed(1)}%</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full transition-all duration-500 ${getBudgetStatusColor()}`}
                style={{ width: `${Math.min(100, budgetUtilization)}%` }}
              />
              {budgetUtilization > 100 && (
                <div className="w-full bg-red-200 rounded-full h-1 mt-1">
                  <div 
                    className="h-1 bg-red-600 rounded-full"
                    style={{ width: `${Math.min(100, budgetUtilization - 100)}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Budget Breakdown by Stops */}
          {stops.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-medium mb-3">Budget Breakdown by Stop</h4>
              <div className="space-y-2">
                {stops.map((stop, index) => {
                  const stopCost = calculateStopCost(stop);
                  const stopPercentage = finalEstimatedCost > 0 ? (stopCost / finalEstimatedCost) * 100 : 0;
                  return (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm">{stop.name || `Stop ${index + 1}`}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{stopPercentage.toFixed(1)}%</span>
                        <span className="text-sm font-semibold">{formatCurrency(stopCost)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Timeline Visualization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Trip Timeline
          </CardTitle>
          <p className="text-sm text-gray-600">
            Visual timeline of your trip stops scaled by duration
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {stops.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No stops have been added to this trip yet.</p>
            </div>
          ) : (
            <>
              {/* Timeline Header */}
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>{formatDate(startDate)}</span>
                <span>{formatDate(endDate)}</span>
              </div>

              {/* Timeline Track */}
              <div className="relative">
                {/* Background timeline */}
                <div className="w-full h-2 bg-gray-200 rounded-full mb-6"></div>
                
                {/* Stop markers on timeline */}
                {stops.map((stop, index) => {
                  const position = getTimelinePosition(stop);
                  return (
                    <div
                      key={index}
                      className="absolute top-0 h-2 bg-blue-500 rounded-full"
                      style={{
                        left: `${position.left}%`,
                        width: `${position.width}%`
                      }}
                    />
                  );
                })}
              </div>

              {/* Stop Details List */}
              <div className="space-y-4">
                {stops.map((stop, index) => (
                  <div key={index} className="border-l-4 border-blue-500 pl-4 py-3 bg-gray-50 rounded-r-lg">
                    <div 
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 cursor-pointer"
                      onClick={() => toggleStopExpansion(stop._id)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {expandedStops[stop._id] ? 
                            <ChevronDown className="w-4 h-4 text-blue-500" /> : 
                            <ChevronRight className="w-4 h-4 text-blue-500" />
                          }
                          <h4 className="font-semibold text-gray-800">{stop.name || `Stop ${index + 1}`}</h4>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 ml-6">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(stop.startDate)}</span>
                            {stop.endDate && stop.endDate !== stop.startDate && (
                              <span> - {formatDate(stop.endDate)}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{calculateStopDuration(stop)} {calculateStopDuration(stop) === 1 ? 'day' : 'days'}</span>
                          </div>
                          {stop.places && (
                            <div className="flex items-center gap-1">
                              <Building2 className="w-3 h-3" />
                              <span>{stop.places.length} {stop.places.length === 1 ? 'place' : 'places'}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            <span className="font-semibold text-blue-600">{formatCurrency(calculateStopCost(stop))}</span>
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className="w-fit">
                        Stop {index + 1}
                      </Badge>
                    </div>

                    {/* Expanded Stop Details */}
                    {expandedStops[stop._id] && stop.places && stop.places.length > 0 && (
                      <div className="mt-4 ml-6 space-y-3">
                        {stop.places.map((place, placeIndex) => (
                          <div key={placeIndex} className="border border-gray-200 rounded-lg p-3 bg-white">
                            <div 
                              className="flex items-center justify-between cursor-pointer"
                              onClick={() => togglePlaceExpansion(place._id)}
                            >
                              <div className="flex items-center gap-2 flex-1">
                                {expandedPlaces[place._id] ? 
                                  <ChevronDown className="w-3 h-3 text-green-500" /> : 
                                  <ChevronRight className="w-3 h-3 text-green-500" />
                                }
                                <Building2 className="w-4 h-4 text-green-500" />
                                <div>
                                  <h5 className="font-medium text-gray-800">{place.name}</h5>
                                  {place.address && (
                                    <p className="text-xs text-gray-500">{place.address}</p>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-xs text-gray-500">
                                  {place.activities?.length || 0} {(place.activities?.length || 0) === 1 ? 'activity' : 'activities'}
                                </div>
                                <div className="text-sm font-semibold text-green-600">
                                  {formatCurrency(calculatePlaceCost(place))}
                                </div>
                              </div>
                            </div>

                            {/* Expanded Place Activities */}
                            {expandedPlaces[place._id] && place.activities && place.activities.length > 0 && (
                              <div className="mt-3 ml-5 space-y-2">
                                {place.activities.map((activity, activityIndex) => (
                                  <div key={activityIndex} className="border-l-2 border-green-200 pl-3 py-2 bg-green-50 rounded-r">
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                          <ActivityIcon className="w-3 h-3 text-green-600" />
                                          <h6 className="font-medium text-gray-800 text-sm">{activity.title}</h6>
                                          <Badge 
                                            variant="outline" 
                                            className={`text-xs ${
                                              activity.status === 'done' ? 'bg-green-100 text-green-700' : 
                                              activity.status === 'cancelled' ? 'bg-red-100 text-red-700' : 
                                              'bg-blue-100 text-blue-700'
                                            }`}
                                          >
                                            {activity.status}
                                          </Badge>
                                        </div>
                                        {activity.description && (
                                          <p className="text-xs text-gray-600 mt-1 ml-5">{activity.description}</p>
                                        )}
                                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-1 ml-5">
                                          {activity.startTime && (
                                            <div className="flex items-center gap-1">
                                              <Clock className="w-3 h-3" />
                                              <span>{new Date(activity.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                                              {activity.endTime && (
                                                <span> - {new Date(activity.endTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                                              )}
                                            </div>
                                          )}
                                          {activity.durationMinutes && (
                                            <span>{Math.floor(activity.durationMinutes / 60)}h {activity.durationMinutes % 60}m</span>
                                          )}
                                          {activity.estimatedCost && (
                                            <div className="flex items-center gap-1">
                                              <DollarSign className="w-3 h-3" />
                                              <span className="font-semibold text-purple-600">₹{activity.estimatedCost}</span>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Trip Statistics */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-center">
                  <div>
                    <div className="text-xl font-bold text-blue-600">{stops.length}</div>
                    <div className="text-xs text-gray-600">Total Stops</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-blue-600">{tripDuration}</div>
                    <div className="text-xs text-gray-600">Trip Days</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-blue-600">
                      {stops.reduce((total, stop) => total + calculateStopDuration(stop), 0)}
                    </div>
                    <div className="text-xs text-gray-600">Stop Days</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-blue-600">
                      {stops.length > 0 ? Math.round(tripDuration / stops.length) : 0}
                    </div>
                    <div className="text-xs text-gray-600">Avg Days/Stop</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-green-600">
                      {stops.reduce((total, stop) => total + (stop.places?.length || 0), 0)}
                    </div>
                    <div className="text-xs text-gray-600">Total Places</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-purple-600">
                      {stops.reduce((total, stop) => 
                        total + (stop.places?.reduce((placeTotal, place) => 
                          placeTotal + (place.activities?.length || 0), 0) || 0), 0)}
                    </div>
                    <div className="text-xs text-gray-600">Total Activities</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TripVisualizer;