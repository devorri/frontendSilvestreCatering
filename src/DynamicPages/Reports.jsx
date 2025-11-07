import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Row,
  Col,
  Form,
  Button,
  Alert,
  Spinner,
  Modal,
} from "react-bootstrap";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import axios from "axios";
import "./Reports.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Reports = () => {
  const [filters, setFilters] = useState({
    start: "",
    end: "",
    status: "",
    venue: "",
  });
  const [data, setData] = useState({
    bookings: [],
    revenueByMonth: [],
    loading: true,
    error: null,
  });
  const [filteredData, setFilteredData] = useState({
    bookings: [],
    revenueByMonth: [],
  });
  const [showFilterModal, setShowFilterModal] = useState(false);

  const venueOptions = [
    "Baliuag Hall",
    "Bulacan Pavilion", 
    "City Garden",
    "Heritage Resort",
    "Skyline Events Place",
    "Grand Ballroom",
    "Sunset Pavilion",
    "Greenfield Gardens",
    "Metro Convention Center",
    "Riverside Hall",
  ];

  const mapStatus = (status) => {
    if (!status) return 'pending';
    const statusMap = {
      'BOOKED_AND_FULLY_PAID': 'completed',
      'PENDING': 'pending',
      'APPROVED': 'approved',
      'CANCELLED': 'cancelled',
      'COMPLETED': 'completed'
    };
    return statusMap[status.toUpperCase()] || 'pending';
  };

  const generateRevenueByMonth = (bookings) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueByMonth = months.map(month => ({ month, revenue: 0 }));
    
    bookings.forEach(booking => {
      if (booking.bookingStatus === 'completed' || booking.bookingStatus === 'BOOKED_AND_FULLY_PAID') {
        const date = new Date(booking.createdAt);
        const monthIndex = date.getMonth();
        if (monthIndex >= 0 && monthIndex < 12) {
          revenueByMonth[monthIndex].revenue += booking.amountPaid || booking.totalAmount || 0;
        }
      }
    });
    
    return revenueByMonth;
  };

  const calculateGrowthRate = () => {
    if (filteredData.revenueByMonth.length < 2) return "0%";
    const recentMonths = filteredData.revenueByMonth.slice(-3);
    if (recentMonths.length < 2) return "0%";
    const current = recentMonths[recentMonths.length - 1].revenue;
    const previous = recentMonths[0].revenue;
    if (previous === 0) return "0%";
    const growth = ((current - previous) / previous) * 100;
    return `${Math.max(0, growth).toFixed(1)}%`;
  };

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setData(prev => ({ ...prev, loading: true, error: null }));
        
        const response = await axios.get('http://localhost:8080/api/booking?page=0&size=100', {
          withCredentials: true
        });
        
        const bookingsData = response.data.content || [];
        const processedBookings = bookingsData.map(booking => ({
          id: booking.id,
          customer: booking.fullName || 'Unknown Customer',
          bookingStatus: mapStatus(booking.bookingStatus),
          totalAmount: booking.totalAmount || 0,
          balance: booking.balance || 0,
          createdAt: booking.createdAt,
          venue: booking.eventDescription || 'Unknown Venue',
          package: booking.packageType || 'Standard',
          amountPaid: booking.amountPaid || 0
        }));

        const revenueData = generateRevenueByMonth(processedBookings);
        
        setData({
          bookings: processedBookings,
          revenueByMonth: revenueData,
          loading: false,
          error: null
        });

        setFilteredData({
          bookings: processedBookings,
          revenueByMonth: revenueData
        });

      } catch (error) {
        console.error('Error fetching bookings:', error);
        setData(prev => ({
          ...prev,
          loading: false,
          error: 'Failed to load booking data.'
        }));
      }
    };

    fetchBookings();
  }, []);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleApplyFilters = () => {
    let filteredBookings = data.bookings.filter(booking => {
      let match = true;

      if (filters.start) {
        const startDate = new Date(filters.start);
        match = match && new Date(booking.createdAt) >= startDate;
      }

      if (filters.end) {
        const endDate = new Date(filters.end);
        endDate.setHours(23, 59, 59, 999);
        match = match && new Date(booking.createdAt) <= endDate;
      }

      if (filters.status) {
        match = match && booking.bookingStatus === filters.status;
      }

      if (filters.venue) {
        match = match && booking.venue === filters.venue;
      }

      return match;
    });

    const filteredRevenue = generateRevenueByMonth(filteredBookings);

    setFilteredData({
      bookings: filteredBookings,
      revenueByMonth: filteredRevenue
    });

    setShowFilterModal(false);
  };

  // Calculate key metrics for the charts
  const metrics = {
    totalBookings: filteredData.bookings.length,
    totalRevenue: filteredData.bookings
      .filter(booking => booking.bookingStatus === 'completed' || booking.bookingStatus === 'BOOKED_AND_FULLY_PAID')
      .reduce((sum, booking) => sum + (booking.amountPaid || booking.totalAmount || 0), 0),
    growthRate: calculateGrowthRate(),
    completedBookings: filteredData.bookings.filter(b => b.bookingStatus === 'completed' || b.bookingStatus === 'BOOKED_AND_FULLY_PAID').length
  };

  const renderCharts = () => {
    // Status Distribution Chart
    const statusData = {
      labels: ["Completed", "Pending", "Approved", "Cancelled"],
      datasets: [{
        data: [
          filteredData.bookings.filter(b => b.bookingStatus === 'completed' || b.bookingStatus === 'BOOKED_AND_FULLY_PAID').length,
          filteredData.bookings.filter(b => b.bookingStatus === 'pending' || b.bookingStatus === 'PENDING').length,
          filteredData.bookings.filter(b => b.bookingStatus === 'approved' || b.bookingStatus === 'APPROVED').length,
          filteredData.bookings.filter(b => b.bookingStatus === 'cancelled' || b.bookingStatus === 'CANCELLED').length
        ],
        backgroundColor: ['#10b981', '#f59e0b', '#3b82f6', '#ef4444'],
        borderWidth: 0,
      }]
    };

    // Revenue Trend Chart
    const revenueData = {
      labels: filteredData.revenueByMonth.map(r => r.month),
      datasets: [{
        data: filteredData.revenueByMonth.map(r => r.revenue),
        backgroundColor: '#3b82f6',
        borderColor: '#3b82f6',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      }]
    };

    // Venue Performance Chart
    const venuePerformance = () => {
      const venueRevenue = {};
      filteredData.bookings.forEach(booking => {
        if (booking.bookingStatus === 'completed' || booking.bookingStatus === 'BOOKED_AND_FULLY_PAID') {
          venueRevenue[booking.venue] = (venueRevenue[booking.venue] || 0) + (booking.amountPaid || booking.totalAmount || 0);
        }
      });

      const topVenues = Object.entries(venueRevenue)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

      return {
        labels: topVenues.map(v => v[0]),
        datasets: [{
          data: topVenues.map(v => v[1]),
          backgroundColor: '#8b5cf6',
          borderWidth: 0,
          borderRadius: 4,
        }]
      };
    };

    const chartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: { 
        legend: { 
          display: true,
          position: 'bottom'
        } 
      },
      scales: {
        x: { 
          grid: { display: false }
        },
        y: { 
          grid: { color: '#f8fafc' }
        }
      }
    };

    const pieChartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: { 
        legend: { 
          display: true,
          position: 'right',
          labels: {
            boxWidth: 12,
            padding: 20,
            font: {
              size: 13
            }
          }
        } 
      }
    };

    return (
      <Row className="charts-grid g-4">
        {/* Booking Status Overview */}
        <Col lg={6}>
          <Card className="chart-card">
            <Card.Body>
              <div className="chart-header">
                <h5>Booking Status</h5>
                <div className="chart-subtitle">{metrics.totalBookings} Total Bookings</div>
              </div>
              <div className="chart-wrapper">
                <Doughnut data={statusData} options={pieChartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Revenue Trend */}
        <Col lg={6}>
          <Card className="chart-card">
            <Card.Body>
              <div className="chart-header">
                <h5>Revenue Trend</h5>
                <div className="chart-subtitle">{metrics.growthRate} Growth</div>
              </div>
              <div className="chart-wrapper">
                <Line data={revenueData} options={chartOptions} />
              </div>
              <div className="revenue-summary">
                <strong>Total Revenue: ₱{metrics.totalRevenue.toLocaleString()}</strong>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Venue Performance */}
        <Col lg={6}>
          <Card className="chart-card">
            <Card.Body>
              <div className="chart-header">
                <h5>Top Performing Venues</h5>
              </div>
              <div className="chart-wrapper">
                <Bar data={venuePerformance()} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Quick Stats */}
        <Col lg={6}>
          <Card className="chart-card">
            <Card.Body>
              <div className="chart-header">
                <h5>Performance Summary</h5>
              </div>
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-value">{metrics.completedBookings}</div>
                  <div className="stat-label">Completed Bookings</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{filteredData.bookings.filter(b => b.bookingStatus === 'pending' || b.bookingStatus === 'PENDING').length}</div>
                  <div className="stat-label">Pending</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{new Set(filteredData.bookings.map(b => b.customer)).size}</div>
                  <div className="stat-label">Unique Customers</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{metrics.growthRate}</div>
                  <div className="stat-label">Revenue Growth</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  };

  if (data.loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading analytics...</p>
        </div>
      </Container>
    );
  }

  if (data.error) {
    return (
      <Container>
        <Alert variant="danger" className="mt-3">
          {data.error}
        </Alert>
      </Container>
    );
  }

  return (
    <div className="reports-dashboard">
      <Container>
        
        {/* Clean Header */}
        <div className="dashboard-header mb-4">
          <div>
            <h1 className="h3 mb-2">Analytics Dashboard</h1>
            <p className="text-muted">Business performance insights and trends</p>
          </div>
          <Button 
            variant="outline-primary" 
            onClick={() => setShowFilterModal(true)}
          >
            Filter Data
          </Button>
        </div>

        {/* Charts Only - No Clutter */}
        {renderCharts()}

      </Container>

      {/* Filters Modal */}
      <Modal show={showFilterModal} onHide={() => setShowFilterModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Filter Analytics</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Start Date</Form.Label>
                <Form.Control 
                  type="date" 
                  value={filters.start}
                  onChange={(e) => handleFilterChange("start", e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>End Date</Form.Label>
                <Form.Control 
                  type="date" 
                  value={filters.end}
                  onChange={(e) => handleFilterChange("end", e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Select 
                  value={filters.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Venue</Form.Label>
                <Form.Select 
                  value={filters.venue}
                  onChange={(e) => handleFilterChange("venue", e.target.value)}
                >
                  <option value="">All Venues</option>
                  {venueOptions.map(venue => (
                    <option key={venue} value={venue}>{venue}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowFilterModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleApplyFilters}>
            Apply Filters
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Reports;