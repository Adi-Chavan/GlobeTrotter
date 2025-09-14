import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar } from './ui/avatar';
import TripFilters from './Trip/TripFilters';
import TripVisualizer from './Trip/TripVisualizer';
import { usePublicTrips, useFavoriteTrip } from '../hooks/use-public-trips';
import { 
  Calendar, 
  MapPin, 
  DollarSign, 
  Eye, 
  Heart,
  User,
  ChevronLeft,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';

import { authUserAtom } from '../lib/auth.atoms';
import { useAtomValue } from 'jotai';

const ExplorePage = () => {
  const user = useAtomValue(authUserAtom);
  const [selectedTrip, setSelectedTrip] = useState(null); // For trip visualization
  const [filters, setFilters] = useState({
    title: '',
    ownerName: '',
    startDate: '',
    endDate: '',
    minBudget: '',
    maxBudget: '',
  });

  const { trips, loading, error, pagination, applyFilters, loadPage } = usePublicTrips(filters);
  const { toggleFavorite } = useFavoriteTrip();

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      title: '',
      ownerName: '',
      startDate: '',
      endDate: '',
      minBudget: '',
      maxBudget: '',
    };
    setFilters(clearedFilters);
    applyFilters(clearedFilters);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleFavorite = async (tripId) => {
    await toggleFavorite(tripId);
  };

  const handleViewTrip = (trip) => {
    setSelectedTrip(trip);
  };

  const handleBackToList = () => {
    setSelectedTrip(null);
  };

  // If a trip is selected, show the visualizer
  if (selectedTrip) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={handleBackToList}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All Trips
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

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-bold">Loading public trips...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-black text-gray-600 mb-2">Error Loading Trips</h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {user ? 'All Trips' : 'Discover Amazing Trips'}
        </h2>
        {user && (
          <Button onClick={() => navigate('/trips/new')}>New Trip</Button>
        )}
      </div>
      {user && (
        <div className="text-sm text-muted-foreground">
          Showing your trips and public trips from the community
        </div>
      )}

      {/* Filters */}
      <TripFilters 
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Results Summary */}
      <div className="mb-6 flex justify-between items-center">
        <p className="text-gray-700 font-bold">
          Showing {trips?.length || 0} trips {pagination && `(Page ${pagination.page} of ${pagination.pages})`}
        </p>
        
        {/* Pagination Controls */}
        {pagination && pagination.pages > 1 && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadPage(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="border-2 border-black bg-white hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-black"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            
            <span className="px-3 py-2 font-bold text-gray-700">
              {pagination.page} / {pagination.pages}
            </span>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadPage(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="border-2 border-black bg-white hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-black"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Trips Grid */}
      {(!trips || trips.length === 0) ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-black text-gray-600 mb-2">No trips found</h3>
          <p className="text-gray-500 mb-4">
            {error ? 'There was an error loading trips. ' : 'Try adjusting your filters to see more results or '}
            <Button variant="link" onClick={() => window.location.reload()} className="p-0 h-auto text-blue-500 underline">
              refresh the page
            </Button>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <Card key={trip._id} className="transition-all hover:-translate-y-1">
              {/* Cover Photo */}
              {trip.coverPhoto && (
                <div className="h-48 bg-gradient-to-r from-blue-100 to-purple-100 border-b-2 border-black relative overflow-hidden">
                  <img 
                    src={trip.coverPhoto} 
                    alt={trip.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              )}

              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-black line-clamp-2">
                  {trip.title}
                </CardTitle>
                <p className="text-sm text-gray-600 line-clamp-2 font-bold">
                  {trip.description}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Trip Owner */}
                <div className="flex items-center gap-2">
                  <Avatar className="w-8 h-8 ">
                    <div className="w-full h-full bg-gradient-to-r from-pink-400 to-purple-500 flex items-center justify-center text-white font-black text-sm">
                      {trip.owner?.firstName?.[0] || 'U'}{trip.owner?.lastName?.[0] || 'U'}
                    </div>
                  </Avatar>
                  <div>
                    <p className="text-sm font-black text-gray-800">
                      {trip.owner?.firstName} {trip.owner?.lastName}
                    </p>
                    <p className="text-xs text-gray-500">Trip Creator</p>
                  </div>
                </div>

                {/* Trip Details */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span className="font-bold">
                      {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                    </span>
                  </div>

                  {trip.budgetRupees && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-bold">₹{trip.budgetRupees.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button 
                    size="sm" 
                    onClick={() => handleViewTrip(trip)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleFavorite(trip._id)}
                    className="border-2 border-black bg-white hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all font-black"
                  >
                    <Heart className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExplorePage;
