import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Row,
  Col,
  Form,
  Button,
  Table,
  Alert,
  Spinner,
  Badge,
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
    reportType: "bookings",
  });
  const [data, setData] = useState({
    bookings: [
      {
        id: "BK001",
        customer: "John Smith",
        bookingStatus: "completed",
        totalAmount: 25000,
        balance: 0,
        createdAt: "2024-01-15",
        venue: "Grand Ballroom",
        package: "Premium"
      },
      {
        id: "BK002",
        customer: "Sarah Johnson",
        bookingStatus: "pending",
        totalAmount: 18000,
        balance: 9000,
        createdAt: "2024-01-18",
        venue: "Skyline Events Place",
        package: "Standard"
      },
      {
        id: "BK003",
        customer: "Mike Wilson",
        bookingStatus: "approved",
        totalAmount: 32000,
        balance: 16000,
        createdAt: "2024-01-20",
        venue: "Heritage Resort",
        package: "Deluxe"
      },
      {
        id: "BK004",
        customer: "Emily Davis",
        bookingStatus: "completed",
        totalAmount: 22000,
        balance: 0,
        createdAt: "2024-01-22",
        venue: "City Garden",
        package: "Standard"
      },
      {
        id: "BK005",
        customer: "Robert Brown",
        bookingStatus: "cancelled",
        totalAmount: 15000,
        balance: 15000,
        createdAt: "2024-01-25",
        venue: "Sunset Pavilion",
        package: "Basic"
      }
    ],
    revenueByMonth: [
      { month: "Jan", revenue: 125000 },
      { month: "Feb", revenue: 145000 },
      { month: "Mar", revenue: 110000 },
      { month: "Apr", revenue: 165000 },
      { month: "May", revenue: 195000 },
      { month: "Jun", revenue: 185000 },
    ],
    loading: false,
    error: null,
  });
  const [sortMode, setSortMode] = useState("date_desc");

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

  // Clean data load
  useEffect(() => {
    setData(prev => ({ ...prev, loading: false }));
  }, []);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleApplyFilters = () => {
    // Filter logic would go here
  };

  // KPIs
  const kpis = {
    totalBookings: data.bookings.length,
    totalRevenue: data.revenueByMonth.reduce((sum, item) => sum + item.revenue, 0),
    outstandingBalance: data.bookings.reduce((sum, booking) => sum + booking.balance, 0),
    activeUsers: new Set(data.bookings.map(b => b.customer)).size,
    completionRate: ((data.bookings.filter(b => b.bookingStatus === "completed").length / data.bookings.length) * 100).toFixed(1) + "%",
    growthRate: "15.2%"
  };

  // Table data
  const renderTable = () => {
    let sortedData = [...data.bookings];

    switch (sortMode) {
      case "total_asc":
        sortedData.sort((a, b) => a.totalAmount - b.totalAmount);
        break;
      case "total_desc":
        sortedData.sort((a, b) => b.totalAmount - a.totalAmount);
        break;
      case "date_asc":
        sortedData.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case "date_desc":
        sortedData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      default:
        break;
    }

    return (
      <div className="table-container">
        <Table className="clean-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Total</th>
              <th>Balance</th>
              <th>Date</th>
              <th>Venue</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((booking) => (
              <tr key={booking.id}>
                <td className="id-cell">#{booking.id}</td>
                <td>{booking.customer}</td>
                <td>
                  <span className={`status-tag ${booking.bookingStatus}`}>
                    {booking.bookingStatus}
                  </span>
                </td>
                <td className="amount">₱{booking.totalAmount.toLocaleString()}</td>
                <td className="amount">₱{booking.balance.toLocaleString()}</td>
                <td>{new Date(booking.createdAt).toLocaleDateString()}</td>
                <td>{booking.venue}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    );
  };

  // Charts
  const renderCharts = () => {
    const statusData = {
      labels: ["Completed", "Pending", "Approved", "Cancelled"],
      datasets: [{
        data: [
          data.bookings.filter(b => b.bookingStatus === 'completed').length,
          data.bookings.filter(b => b.bookingStatus === 'pending').length,
          data.bookings.filter(b => b.bookingStatus === 'approved').length,
          data.bookings.filter(b => b.bookingStatus === 'cancelled').length
        ],
        backgroundColor: ['#10b981', '#f59e0b', '#3b82f6', '#ef4444'],
        borderWidth: 0,
      }]
    };

    const revenueData = {
      labels: data.revenueByMonth.map(r => r.month),
      datasets: [{
        data: data.revenueByMonth.map(r => r.revenue),
        backgroundColor: '#3b82f6',
        borderWidth: 0,
        borderRadius: 4,
      }]
    };

    const trendData = {
      labels: data.revenueByMonth.map(r => r.month),
      datasets: [{
        data: data.revenueByMonth.map(r => r.revenue),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      }]
    };

    const chartOptions = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: '#f8fafc' } }
      }
    };

    return (
      <Row className="charts-grid">
        <Col md={4}>
          <Card className="chart-card">
            <Card.Body>
              <div className="chart-header">
                <h6>Bookings Status</h6>
              </div>
              <div className="chart-wrapper">
                <Doughnut data={statusData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="chart-card">
            <Card.Body>
              <div className="chart-header">
                <h6>Monthly Revenue</h6>
                <Badge bg="light" text="dark">₱925,000</Badge>
              </div>
              <div className="chart-wrapper">
                <Bar data={revenueData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="chart-card">
            <Card.Body>
              <div className="chart-header">
                <h6>Revenue Trend</h6>
                <Badge bg="success">+15.2%</Badge>
              </div>
              <div className="chart-wrapper">
                <Line data={trendData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  };

  if (data.loading) {
    return (
      <Container className="loading-state">
        <Spinner />
        <p>Loading dashboard...</p>
      </Container>
    );
  }

  return (
    <div className="reports-dashboard">
      <Container fluid>
        
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Analytics Dashboard</h1>
            <p>Performance metrics and business insights</p>
          </div>
          <div className="header-info">
            <Badge bg="outline-secondary">{filters.reportType}</Badge>
            <span>Updated just now</span>
          </div>
        </div>

        {/* Filters */}
        <Card className="filters-card">
          <Card.Body>
            <Row className="filter-row">
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    value={filters.start}
                    onChange={(e) => handleFilterChange("start", e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>End Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    value={filters.end}
                    onChange={(e) => handleFilterChange("end", e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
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
              <Col md={2}>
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
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Report Type</Form.Label>
                  <Form.Select 
                    value={filters.reportType}
                    onChange={(e) => handleFilterChange("reportType", e.target.value)}
                  >
                    <option value="bookings">Bookings</option>
                    <option value="revenue">Revenue</option>
                    <option value="users">Users</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={2}>
                <div className="filter-actions">
                  <Button variant="primary" onClick={handleApplyFilters}>
                    Apply Filters
                  </Button>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* KPI Cards */}
        <Row className="kpi-grid">
          <Col md={2}>
            <Card className="kpi-card">
              <Card.Body>
                <div className="kpi-value">{kpis.totalBookings}</div>
                <div className="kpi-label">Total Bookings</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="kpi-card">
              <Card.Body>
                <div className="kpi-value">₱{kpis.totalRevenue.toLocaleString()}</div>
                <div className="kpi-label">Total Revenue</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="kpi-card">
              <Card.Body>
                <div className="kpi-value">₱{kpis.outstandingBalance.toLocaleString()}</div>
                <div className="kpi-label">Outstanding</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="kpi-card">
              <Card.Body>
                <div className="kpi-value">{kpis.activeUsers}</div>
                <div className="kpi-label">Active Users</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="kpi-card">
              <Card.Body>
                <div className="kpi-value">{kpis.completionRate}</div>
                <div className="kpi-label">Completion Rate</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2}>
            <Card className="kpi-card">
              <Card.Body>
                <div className="kpi-value">{kpis.growthRate}</div>
                <div className="kpi-label">Growth Rate</div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Charts */}
        {renderCharts()}

        {/* Insights */}
        <Card className="insights-card">
          <Card.Body>
            <div className="section-header">
              <h5>Key Insights</h5>
            </div>
            <Row>
              <Col md={4}>
                <div className="insight-item">
                  <div className="insight-title">Venue Performance</div>
                  <div className="insight-text">Heritage Resort is your top performer with ₱32,000 revenue</div>
                  <div className="insight-hint">Consider promoting underperforming venues</div>
                </div>
              </Col>
              <Col md={4}>
                <div className="insight-item">
                  <div className="insight-title">Seasonal Trends</div>
                  <div className="insight-text">January shows highest booking volume with 5 bookings</div>
                  <div className="insight-hint">Prepare resources for peak periods</div>
                </div>
              </Col>
              <Col md={4}>
                <div className="insight-item">
                  <div className="insight-title">Revenue Growth</div>
                  <div className="insight-text">15.2% monthly growth rate detected</div>
                  <div className="insight-hint">Maintain current operational strategies</div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Data Table */}
        <Card className="data-card">
          <Card.Body>
            <div className="section-header">
              <h5>Booking Details</h5>
              <div className="table-controls">
                <Form.Select 
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value)}
                  className="sort-select"
                >
                  <option value="date_desc">Newest First</option>
                  <option value="date_asc">Oldest First</option>
                  <option value="total_desc">Highest Amount</option>
                  <option value="total_asc">Lowest Amount</option>
                </Form.Select>
                <Button variant="outline-secondary" size="sm">
                  Export Data
                </Button>
              </div>
            </div>
            {renderTable()}
          </Card.Body>
        </Card>

      </Container>
    </div>
  );
};

export default Reports;