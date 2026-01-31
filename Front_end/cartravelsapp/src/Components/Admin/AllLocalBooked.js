import React, { Component } from 'react'
import authHeader from '../services/auth-header'
import Table from 'react-bootstrap/Table'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import Form from 'react-bootstrap/Form'

export default class AllLocalBooked extends Component {
    constructor(){
        super();
        this.searchinput = React.createRef();
        this.state = {
            previousBookingList: [],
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
        this.fetchLocalBookings();
        this.fetchDrivers();
    }

    fetchLocalBookings = () => {
        fetch('http://localhost:8010/api/v1/carbookedusers',{
            headers:authHeader()
        })
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            return res.json();
        })
        .then(data=>{
            console.log('Local bookings data:', data);
            if (data.success && data.data) {
                this.setState({previousBookingList: data.data});
            } else {
                this.setState({previousBookingList: []});
            }
        })
        .catch(error => {
            console.error('Error fetching local bookings:', error);
            this.setState({previousBookingList: []});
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
        const searchTerm = this.searchinput.current.value.trim();
        if (!searchTerm) {
            alert('Please enter a user ID to search');
            return;
        }
        
        this.setState({displayAll:false})
        fetch('http://localhost:8010/api/v1/carbookedusers/user/'+ searchTerm,{
            headers:authHeader()
        })
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            return res.json();
        })
        .then(data=>{
            console.log('Search results:', data);
            if (data.success && data.data) {
                this.setState({searchList: data.data});
            } else {
                this.setState({searchList: []});
            }
        })
        .catch(error => {
            console.error('Error searching bookings:', error);
            this.setState({searchList: []});
            alert('No bookings found for user: ' + searchTerm);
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
        const driverActiveBookings = this.state.previousBookingList.filter(booking => 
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
            const response = await fetch(`http://localhost:8010/api/v1/carbookedusers/${this.state.selectedBooking._id}/assign-driver`, {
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
                this.fetchLocalBookings(); // Refresh the list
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
            const response = await fetch(`http://localhost:8010/api/v1/carbookedusers/${booking._id}/remove-driver`, {
                method: 'PATCH',
                headers: authHeader()
            });

            const data = await response.json();

            if (data.success) {
                alert('Driver removed successfully!');
                this.fetchLocalBookings(); // Refresh the list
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
            var display = this.state.previousBookingList
        }else{
            var display = this.state.searchList
        }

        console.log("length => ",display.length)
        let FetchedData;
        if(!display.length){
            FetchedData = (
                <tr>
                    <td colSpan="9" className="text-center">
                        {this.state.displayAll ? "No local bookings found" : "No bookings found for this user"}
                    </td>
                </tr>
            );
        }else{
            FetchedData = display.map((previousBooking, i)=>{
                return (
                        <tr key={i}>
                            <th scope="row">{i+1}</th>
                            <td>{previousBooking.usernameid || 'N/A'}</td>
                            <td>{previousBooking.user_name || 'N/A'}</td>
                            <td>{previousBooking.phoneNumber || 'N/A'}</td>
                            <td>{previousBooking.FromLocation || 'N/A'}</td>
                            <td>{previousBooking.ToLocation || 'N/A'}</td>
                            <td>{previousBooking.DateTime || 'N/A'}</td>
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
            <div className="container mt-4">
                <div className="row">
                    <div className="col-12">
                        <h2 className="mb-4">Local Package Booked List</h2>
                        
                        <form className="form-inline mb-4">
                            <div className="form-group mr-3">
                                <input 
                                    type="text"  
                                    ref={this.searchinput} 
                                    className="form-control" 
                                    id="inputsearch" 
                                    placeholder="Search By User ID" 
                                    autoComplete="off"
                                />
                            </div>
                            <button 
                                type="submit" 
                                className="btn btn-warning mr-2" 
                                onClick={this.search.bind(this)}
                            >
                                Search
                            </button>
                            <button 
                                type="submit" 
                                className="btn btn-secondary" 
                                onClick={this.allbooking.bind(this)}
                            >
                                All Bookings
                            </button>
                        </form>
                    </div>
                </div>
            </div>


        <Table responsive className="table table-striped">
            <thead className="thead-dark">
                <tr>
                    <th scope="col">#</th>
                    <th scope="col">User Id</th>
                    <th scope="col">Booked by</th>
                    <th scope="col">Phone No.</th>
                    <th scope="col">Pick Up</th>
                    <th scope="col">Drop</th>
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
