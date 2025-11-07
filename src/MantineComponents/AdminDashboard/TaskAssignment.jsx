import { useState, useEffect } from "react";
import {
  FaPlus,
  FaUserCheck,
  FaSpinner,
  FaEllipsisV,
  FaCalendarAlt,
  FaUsers,
  FaExclamationTriangle,
} from "react-icons/fa";
import api from "../../api"; // Import your API instance

export default function TaskAssignment() {
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [assignmentNotes, setAssignmentNotes] = useState("");

  // Fetch bookings and staff on component mount
  useEffect(() => {
    fetchBookings();
    fetchStaff();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the API instance - note the URL is relative to baseURL
      const response = await api.get('/booking?includeStaff=true&size=50');
      
      console.log('Bookings data:', response.data);
      setBookings(response.data.content || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError(`Failed to load bookings: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      setError(null);
      
      // Use the API instance
      const response = await api.get('/staff');
      
      console.log('Staff data:', response.data);
      setStaffMembers(response.data);
    } catch (error) {
      console.error('Error fetching staff:', error);
      setError(`Failed to load staff: ${error.message}`);
    }
  };

  const handleStaffSelect = (member) => {
    setSelectedStaff(member);
  };

  const handleBookingSelect = (booking) => {
    setSelectedBooking(booking);
  };

  const handleAssignStaff = async () => {
    if (!selectedStaff || !selectedBooking) {
      alert("Please select both a booking and a staff member");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await api.post(
        `/booking/${selectedBooking.id}/assign-staff`,
        {
          staffIds: [selectedStaff.staffId],
          notes: assignmentNotes || `Assigned to ${selectedStaff.role}`
        }
      );

      if (response.status === 200) {
        const updatedBooking = response.data;
        alert(`Successfully assigned ${selectedStaff.name} to ${selectedBooking.eventDescription}`);
        
        // Refresh bookings to show updated assignments
        fetchBookings();
        
        // Reset selections
        setSelectedStaff(null);
        setSelectedBooking(null);
        setAssignmentNotes("");
      }
    } catch (error) {
      console.error('Error assigning staff:', error);
      setError(`Failed to assign staff: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Group staff by category
  const staffByCategory = staffMembers.reduce((acc, member) => {
    if (!acc[member.category]) acc[member.category] = [];
    acc[member.category].push(member);
    return acc;
  }, {});

  return (
    <div className="max-w-[1400px] mx-auto p-5 bg-gradient-to-br from-gray-100 to-blue-100 min-h-screen">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 p-5 bg-white rounded-xl shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-yellow-700 to-yellow-300 text-white text-xl">
            <FaPlus />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              Staff Assignment
            </h1>
            <p className="text-sm text-gray-500">
              Silvestre's Events and Exquisite Style
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-green-400 text-white font-bold">
            LB
          </div>
          <div>
            <div className="font-semibold">Laurence Benito</div>
            <div className="text-sm text-gray-500">Event Manager</div>
          </div>
        </div>
      </header>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <FaExclamationTriangle className="text-red-500" />
          <div>
            <div className="font-medium text-red-800">Connection Error</div>
            <div className="text-sm text-red-600">{error}</div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid lg:grid-cols-[1fr_400px] gap-6">
        {/* Bookings Section */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-800">Event Bookings</h2>
            <button 
              className="flex items-center gap-2 bg-gradient-to-br from-yellow-700 to-yellow-300 text-white px-4 py-2 rounded-md hover:shadow-md"
              onClick={fetchBookings}
            >
              <FaSpinner className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>

          <div className="grid gap-5">
            {loading ? (
              <div className="flex justify-center items-center py-8">
                <FaSpinner className="animate-spin text-2xl text-yellow-600" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FaCalendarAlt className="text-4xl text-gray-300 mx-auto mb-3" />
                <div>No bookings found</div>
                <div className="text-sm mt-2">Create some bookings in your system first</div>
              </div>
            ) : (
              bookings.map((booking) => (
                <div 
                  key={booking.id}
                  onClick={() => handleBookingSelect(booking)}
                  className={`border p-4 rounded-lg shadow hover:shadow-lg transition cursor-pointer ${
                    selectedBooking?.id === booking.id ? 'ring-2 ring-yellow-500' : ''
                  }`}
                >
                  <div className="flex justify-between mb-3">
                    <div className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      booking.bookingStatus === 'CONFIRMED' ? 'bg-green-100 text-green-600' :
                      booking.bookingStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {booking.bookingStatus}
                    </div>
                    <div className="cursor-pointer text-gray-400">
                      <FaEllipsisV />
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-semibold mb-2 text-gray-800">
                    {booking.eventDescription}
                  </h3>
                  
                  <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <FaCalendarAlt />
                      {new Date(booking.requestedDate).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <FaUsers />
                      {booking.assignedStaff?.length || 0} assigned
                    </div>
                  </div>

                  <p className="text-sm text-gray-500 mb-3">
                    Client: {booking.fullName} • {booking.userEmail}
                  </p>

                  {/* Payment Progress */}
                  <div className="mb-3">
                    <div className="flex justify-between text-sm text-gray-500 mb-1">
                      <span>Payment Progress</span>
                      <span className="font-semibold text-gray-800">
                        {booking.amountPaid && booking.totalAmount ? 
                         Math.round((booking.amountPaid / booking.totalAmount) * 100) : 0}%
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 transition-all" 
                        style={{ 
                          width: `${booking.amountPaid && booking.totalAmount ? 
                                 Math.round((booking.amountPaid / booking.totalAmount) * 100) : 0}%` 
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Assigned Staff */}
                  {booking.assignedStaff && booking.assignedStaff.length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs text-gray-400 mb-2">Assigned Staff:</div>
                      <div className="flex flex-wrap gap-2">
                        {booking.assignedStaff.map((staff) => (
                          <span 
                            key={staff.staffId}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full"
                          >
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            {staff.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex justify-between items-center text-sm mt-3">
                    <div className="text-gray-400">
                      #{booking.id.toString().padStart(3, '0')}
                    </div>
                    <div className="text-lg font-semibold text-gray-800">
                      ₱{booking.totalAmount?.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Staff & Assignment Section */}
        <div className="space-y-6">
          {/* Staff Section */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Team Members
              </h2>
              <button
                className="flex items-center gap-2 border border-yellow-700 text-yellow-700 px-4 py-2 rounded-md hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleAssignStaff}
                disabled={!selectedStaff || !selectedBooking || loading}
              >
                <FaUserCheck />{" "}
                {selectedStaff && selectedBooking
                  ? `Assign to Booking`
                  : "Assign Staff"}
              </button>
            </div>

            <div className="max-h-[500px] overflow-y-auto space-y-4">
              {Object.entries(staffByCategory).map(([category, members]) => (
                <div key={category} className="mb-4">
                  <h3 className="font-semibold text-gray-700 mb-2 text-sm border-b pb-1">
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {members.map((member) => (
                      <div
                        key={member.staffId}
                        onClick={() => handleStaffSelect(member)}
                        className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition ${
                          selectedStaff?.staffId === member.staffId
                            ? "bg-blue-100 border border-blue-500"
                            : "hover:bg-gray-100"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-yellow-700 to-yellow-300 text-white font-semibold">
                          {member.avatarInitials || member.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-800 truncate">
                            {member.name}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            {member.role}
                          </div>
                        </div>
                        {member.contactInfo && (
                          <div className="text-xs text-gray-400 hidden sm:block">
                            {member.contactInfo}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assignment Details Section */}
          {selectedBooking && (
            <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Assignment Details
              </h3>
              
              <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                <div className="text-sm font-medium text-blue-800">
                  Selected Booking
                </div>
                <div className="text-xs text-blue-600">
                  {selectedBooking.eventDescription}
                </div>
                <div className="text-xs text-blue-500 mt-1">
                  Client: {selectedBooking.fullName}
                </div>
              </div>

              {selectedStaff && (
                <div className="p-3 bg-green-50 rounded-md border border-green-200">
                  <div className="text-sm font-medium text-green-800">
                    Selected Staff
                  </div>
                  <div className="text-xs text-green-600">
                    {selectedStaff.name} - {selectedStaff.role}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assignment Notes (Optional)
                </label>
                <textarea
                  rows="3"
                  placeholder="Add any specific instructions or notes..."
                  value={assignmentNotes}
                  onChange={(e) => setAssignmentNotes(e.target.value)}
                  className="w-full p-2 border rounded-md"
                />
              </div>

              <button
                onClick={handleAssignStaff}
                disabled={!selectedStaff || !selectedBooking || loading}
                className="w-full flex items-center justify-center gap-2 bg-yellow-700 text-white px-4 py-2 rounded-md hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <FaSpinner className="animate-spin" /> : <FaUserCheck />} 
                {loading ? 'Assigning...' : `Assign ${selectedStaff?.name.split(' ')[0] || 'Staff'} to Booking`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}