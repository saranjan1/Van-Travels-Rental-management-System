import React, { Component } from 'react'
import authHeader from '../services/auth-header'
import Table from 'react-bootstrap/Table'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import Form from 'react-bootstrap/Form'

export default class AllTourBooked extends Component {
    constructor(){
        super();
        this.searchinput = React.createRef();
        this.state = {
            tourpreviousBookingList: [],
            searchList: [], 
            displayAll: true,
            drivers: [],
            showDriverModal: false,
            selectedBooking: null,
            selectedDriver: '',
            loading: false
        }
    }

    componentDidMount(){
        this.fetchTourBookings();
        this.fetchDrivers();
    }

    fetchTourBookings = () => {
        fetch('http://localhost:8010/api/v1/cartourbookedusers',{
            headers:authHeader()
        })
        .then(res=>res.json())
        .then(data=>{
            if (data.success && data.data) {
                this.setState({tourpreviousBookingList: data.data});
            } else {
                this.setState({tourpreviousBookingList: []});
            }
            console.log('Tour bookings:', this.state.tourpreviousBookingList);
        })
        .catch(error => {
            console.error('Error fetching tour bookings:', error);
            this.setState({tourpreviousBookingList: []});
        });
    }

    fetchDrivers = () => {
        fetch('http://localhost:8010/api/v1/drivers', {
            headers: authHeader()
        })
        .then(res => res.json())
        .then(data => {
            if (data.success && data.data) {
                this.setState({drivers: data.data});
            } else {
                this.setState({drivers: []});
            }
        })
        .catch(error => {
            console.error('Error fetching drivers:', error);
            this.setState({drivers: []});
        });
    }

    search(e){
        e.preventDefault();
        this.setState({displayAll:false})
        fetch('http://localhost:8010/api/v1/cartourbookedusers/'+ this.searchinput.current.value,{
            headers:authHeader()
        })
        .then(res=>res.json())
        .then(data=>{
            this.setState({searchList : data})
        });   
    }

    allbooking(e){
        e.preventDefault();
        this.searchinput.current.value="";
        this.setState({displayAll:true});
    }

    // Driver assignment methods
    handleAssignDriver = (booking) => {
        this.setState({
            selectedBooking: booking,
            selectedDriver: booking.driver ? booking.driver._id : '',
            showDriverModal: true
        });
    }

    handleDriverChange = (e) => {
        this.setState({selectedDriver: e.target.value});
    }

    handleAssignDriverSubmit = async () => {
        if (!this.state.selectedDriver) {
            alert('Please select a driver');
            return;
        }

        // Check if driver is already assigned to another active booking
        const selectedDriver = this.state.drivers.find(d => d._id === this.state.selectedDriver);
        const driverActiveBookings = this.state.tourpreviousBookingList.filter(booking => 
            booking.driver && 
            booking.driver._id === this.state.selectedDriver && 
            booking.status !== 'completed' && 
            booking.status !== 'cancelled'
        );

        if (driverActiveBookings.length > 0) {
            alert(`Driver ${selectedDriver.name} is already assigned to an active booking. Please wait for completion before assigning another booking.`);
            return;
        }

        this.setState({loading: true});

        try {
            const response = await fetch(`http://localhost:8010/api/v1/cartourbookedusers/${this.state.selectedBooking._id}/assign-driver`, {
                method: 'PATCH',
                headers: {
                    ...authHeader(),
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    driverId: this.state.selectedDriver
                })
            });

            const data = await response.json();

            if (data.success) {
                alert('Driver assigned successfully!');
                this.fetchTourBookings(); // Refresh the list
                this.handleCloseModal();
            } else {
                alert(data.message || 'Failed to assign driver');
            }
        } catch (error) {
            console.error('Error assigning driver:', error);
            alert('Error assigning driver. Please try again.');
        } finally {
            this.setState({loading: false});
        }
    }

    handleRemoveDriver = async (booking) => {
        if (!window.confirm('Are you sure you want to remove the driver from this booking?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:8010/api/v1/cartourbookedusers/${booking._id}/remove-driver`, {
                method: 'PATCH',
                headers: authHeader()
            });

            const data = await response.json();

            if (data.success) {
                alert('Driver removed successfully!');
                this.fetchTourBookings(); // Refresh the list
            } else {
                alert(data.message || 'Failed to remove driver');
            }
        } catch (error) {
            console.error('Error removing driver:', error);
            alert('Error removing driver. Please try again.');
        }
    }

    handleCloseModal = () => {
        this.setState({
            showDriverModal: false,
            selectedBooking: null,
            selectedDriver: ''
        });
    }

    render() {
        if(this.state.displayAll){
            var display = this.state.tourpreviousBookingList
        }else{
            var display = this.state.searchList
        }

        console.log("length => ",display.length)

        if(!display.length){
            var FetchedData = (
                <tr>
                    <td colSpan="11" className="text-center">
                        {this.state.displayAll ? "No tour bookings found" : "No bookings found for this user"}
                    </td>
                </tr>
            )
        }else{
            var FetchedData = display.map((previousBooking, i)=>{
                return (
                        <tr key={i}>
                            <th scope="row">{i+1}</th>
                            <td>{previousBooking.usernameid}</td>
                            <td>{previousBooking.name}</td>
                            <td>{previousBooking.phoneNumber}</td>
                            <td>{previousBooking.packagename}</td>
                            <td>{previousBooking.carType}</td>
                            <td>{previousBooking.noofdays}</td>
                            <td>{previousBooking.packageprice}</td>
                            <td>{previousBooking.packageDate}</td>
                            <td>
                                <span className={`badge ${
                                    previousBooking.status === 'completed' ? 'badge-success' :
                                    previousBooking.status === 'in_progress' ? 'badge-warning' :
                                    previousBooking.status === 'cancelled' ? 'badge-danger' : 'badge-secondary'
                                }`}>
                                    {previousBooking.status || 'assigned'}
                                </span>
                            </td>
                            <td>
                                {previousBooking.driver ? (
                                    <div>
                                        <span className="badge badge-success">
                                            {previousBooking.driver.name}
                                        </span>
                                        <br/>
                                        <small className="text-muted">{previousBooking.driver.email}</small>
                                        <br/>
                                        {previousBooking.status !== 'completed' && (
                                            <Button 
                                                size="sm" 
                                                variant="outline-danger" 
                                                onClick={() => this.handleRemoveDriver(previousBooking)}
                                                className="mt-1"
                                            >
                                                Remove Driver
                                            </Button>
                                        )}
                                    </div>
                                ) : (
                                    <Button 
                                        size="sm" 
                                        variant="primary" 
                                        onClick={() => this.handleAssignDriver(previousBooking)}
                                    >
                                        Assign Driver
                                    </Button>
                                )}
                            </td>
                        </tr>
                );
            })
        }
      

    return (
        <div className="MainDiv">
             <div className="bookinglist">
                <form class="form-inline">

                    <h2 className="col-12 col-sm-12 col-md-6 col-xl-6 heading-book">Tour Package Booked List</h2>

                    <div className="col-12 col-sm-12 col-md-6 col-xl-6">
                        <div class="form-group">
                            <input type="text"  ref = {this.searchinput} className="form-control m-2 " id="inputsearch" placeholder="Search By User Id" autocomplete="off"/>
                            <button type="submit" className="btn btn-warning m-2" onClick={this.search.bind(this)}>Search</button>
                            <button type="submit" className="btn btn-secondary m-2" onClick={this.allbooking.bind(this)}>All Bookings</button>
                        </div>
                    </div>

                </form>
            </div>

        <Table responsive className="table table-striped">
            <thead className="thead-dark">
                <tr>
                    <th scope="col">#</th>
                    <th scope="col">User Id</th>
                    <th scope="col">Booked by</th>
                    <th scope="col">Phone No.</th>
                    <th scope="col">Package Name</th>
                    <th scope="col">Car Type</th>
                    <th scope="col">Days</th>
                    <th scope="col">Price</th>
                    <th scope="col">Booked Date</th>
                    <th scope="col">Status</th>
                    <th scope="col">Driver Assignment</th>
                </tr>
            </thead>
            <tbody>
                {FetchedData}
            </tbody>
        </Table>

        {/* Driver Assignment Modal */}
        <Modal show={this.state.showDriverModal} onHide={this.handleCloseModal}>
            <Modal.Header closeButton>
                <Modal.Title>Assign Driver</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group>
                        <Form.Label>Select Driver:</Form.Label>
                        <Form.Control 
                            as="select" 
                            value={this.state.selectedDriver}
                            onChange={this.handleDriverChange}
                        >
                            <option value="">Choose a driver...</option>
                            {this.state.drivers.map(driver => (
                                <option key={driver._id} value={driver._id}>
                                    {driver.name} - {driver.email} ({driver.experienceYears} years exp)
                                </option>
                            ))}
                        </Form.Control>
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={this.handleCloseModal}>
                    Cancel
                </Button>
                <Button 
                    variant="primary" 
                    onClick={this.handleAssignDriverSubmit}
                    disabled={this.state.loading}
                >
                    {this.state.loading ? 'Assigning...' : 'Assign Driver'}
                </Button>
            </Modal.Footer>
        </Modal>
        </div>
    )
    }
}

