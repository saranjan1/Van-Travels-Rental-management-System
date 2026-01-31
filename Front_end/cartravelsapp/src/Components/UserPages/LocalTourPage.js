import React, { Component } from 'react'
import {Container, Row, Col} from 'react-bootstrap' 
import {Link} from "react-router-dom";
import AuthService from '../services/auth'
import SessionManager from '../services/sessionManager'

export default class LocalTourPage extends Component {
    constructor(){
        super();
        this.username_ = false;
        this.phonenum_ = false;
        this.pickup_ = false;
        this.drop_ = false;
        this.state = {
            username: "",
            usernameCheck: "form-control",
            phonenumber: "",
            phonenumberCheck: "form-control",
            pickupLocation: "",
            pickupLocationCheck: "form-control",
            dropLocation: "",
            dropLocationCheck: "form-control"
        }
    }

    componentDidMount(){
        // Check authentication
        if(!AuthService.isAuthenticated() || AuthService.findrole() !== "user"){
            alert("Please login to book local tours");
            this.props.history.push("/login");
            return;
        }
        
        console.log('✅ LocalTourPage loaded - User authenticated');
    }

    usernameHandler(event){
        const username = event.target.value.trim();
        const validUsername = /^[a-zA-Z\s]{3,25}$/;
        
        if (validUsername.test(username)) {
            this.setState({
                username: username,
                usernameCheck: "form-control is-valid"
            });
            this.username_ = true;
        } else {
            this.setState({
                username: username,
                usernameCheck: "form-control is-invalid"
            });
            this.username_ = false;
        }
    }

    phonenumberHandler(event){
        const phonenumber = event.target.value;
        const validPhoneNumber = /^[6-9][0-9]{9}$/;
        
        if (validPhoneNumber.test(phonenumber) && phonenumber.length === 10) {
            this.setState({
                phonenumber: phonenumber,
                phonenumberCheck: "form-control is-valid"
            });
            this.phonenum_ = true;
        } else {
            this.setState({
                phonenumber: phonenumber,
                phonenumberCheck: "form-control is-invalid"
            });
            this.phonenum_ = false;
        }
    }

    pickupLocationHandler(event){
        const pickupLocation = event.target.value.trim();
        
        if (pickupLocation.length >= 10) {
            this.setState({
                pickupLocation: pickupLocation,
                pickupLocationCheck: "form-control is-valid"
            });
            this.pickup_ = true;
        } else {
            this.setState({
                pickupLocation: pickupLocation,
                pickupLocationCheck: "form-control is-invalid"
            });
            this.pickup_ = false;
        }
    }

    dropLocationHandler(event){
        const dropLocation = event.target.value.trim();
        
        if (dropLocation.length >= 10) {
            this.setState({
                dropLocation: dropLocation,
                dropLocationCheck: "form-control is-valid"
            });
            this.drop_ = true;
        } else {
            this.setState({
                dropLocation: dropLocation,
                dropLocationCheck: "form-control is-invalid"
            });
            this.drop_ = false;
        }
    }

    proceedToBooking(){
        if(!this.username_ || !this.phonenum_ || !this.pickup_ || !this.drop_){
            alert("Please fill in all required fields");
            return;
        }
        
        // Store all booking details using SessionManager
        SessionManager.setBookingSessionData({
            userName: this.state.username,
            phoneNumber: this.state.phonenumber,
            pickupLocation: this.state.pickupLocation,
            dropLocation: this.state.dropLocation
        });
        
        console.log('✅ All booking details stored:', {
            username: this.state.username,
            phonenumber: this.state.phonenumber,
            pickupLocation: this.state.pickupLocation,
            dropLocation: this.state.dropLocation
        });
        
        // Navigate directly to confirm booking page
        this.props.history.push('/confirmbooking');
    }

    render(){
        return (
            <div className="MainDiv">
                <div className="container mt-4">
                    <div className="row justify-content-center">
                        <div className="col-md-8">
                            <div className="card">
                                <div className="card-header bg-primary text-white">
                                    <h4 className="mb-0">
                                        <i className="fas fa-car mr-2"></i>
                                        Local Tour Booking
                                    </h4>
                                </div>
                                <div className="card-body">
                                    <p className="text-muted mb-4">
                                        Fill in your details to proceed with local tour booking.
                                    </p>
                                    
                                    {/* User Details Form */}
                                    <div className="form-group row">
                                        <div className="col-md-6 mb-3">
                                            <label htmlFor="username" className="form-label">
                                                <i className="fas fa-user mr-2"></i>
                                                Full Name
                                            </label>
                                            <input 
                                                type="text" 
                                                className={this.state.usernameCheck} 
                                                id="username" 
                                                placeholder="Enter your full name"
                                                value={this.state.username}
                                                onChange={this.usernameHandler.bind(this)}
                                            />
                                            <small className="form-text text-muted">
                                                Enter 3-25 characters (letters and spaces only)
                                            </small>
                                        </div>
                                        
                                        <div className="col-md-6 mb-3">
                                            <label htmlFor="phonenumber" className="form-label">
                                                <i className="fas fa-phone mr-2"></i>
                                                Phone Number
                                            </label>
                                            <input 
                                                type="tel" 
                                                className={this.state.phonenumberCheck} 
                                                id="phonenumber" 
                                                placeholder="Enter 10-digit phone number"
                                                value={this.state.phonenumber}
                                                onChange={this.phonenumberHandler.bind(this)}
                                                maxLength="10"
                                            />
                                            <small className="form-text text-muted">
                                                Enter 10-digit number starting with 6-9
                                            </small>
                                        </div>
                                    </div>

                                    {/* Location Details Form */}
                                    <div className="form-group row">
                                        <div className="col-md-6 mb-3">
                                            <label htmlFor="pickupLocation" className="form-label">
                                                <i className="fas fa-map-marker-alt mr-2"></i>
                                                Pickup Location
                                            </label>
                                            <input 
                                                type="text" 
                                                className={this.state.pickupLocationCheck} 
                                                id="pickupLocation" 
                                                placeholder="Enter pickup location (minimum 10 characters)"
                                                value={this.state.pickupLocation}
                                                onChange={this.pickupLocationHandler.bind(this)}
                                            />
                                            <small className="form-text text-muted">
                                                Enter your pickup location (minimum 10 characters)
                                            </small>
                                        </div>
                                        
                                        <div className="col-md-6 mb-3">
                                            <label htmlFor="dropLocation" className="form-label">
                                                <i className="fas fa-location-arrow mr-2"></i>
                                                Drop Location
                                            </label>
                                            <input 
                                                type="text" 
                                                className={this.state.dropLocationCheck} 
                                                id="dropLocation" 
                                                placeholder="Enter drop location (minimum 10 characters)"
                                                value={this.state.dropLocation}
                                                onChange={this.dropLocationHandler.bind(this)}
                                            />
                                            <small className="form-text text-muted">
                                                Enter your drop location (minimum 10 characters)
                                            </small>
                                        </div>
                                    </div>

                                    {/* Information Alert */}
                                    <div className="alert alert-info">
                                        <h6 className="mb-0">
                                            <i className="fas fa-info-circle mr-2"></i>
                                            Fill in all the details above to proceed with your local tour booking
                                        </h6>
                                    </div>

                                    {/* Action Button */}
                                    <div className="text-center mt-4">
                                        <button 
                                            type="button" 
                                            className="btn btn-primary btn-lg" 
                                            onClick={this.proceedToBooking.bind(this)}
                                            disabled={!this.username_ || !this.phonenum_ || !this.pickup_ || !this.drop_}
                                        >
                                            <i className="fas fa-check mr-2"></i>
                                            Proceed to Booking Confirmation
                                        </button>
                                        
                                        {(!this.username_ || !this.phonenum_ || !this.pickup_ || !this.drop_) && (
                                            <div className="text-muted small mt-2">
                                                Please fill in all required fields to continue
                                            </div>
                                        )}
                                    </div>

                                    {/* Navigation Links */}
                                    <div className="text-center mt-4">
                                        <Link to="/homepage" className="btn btn-outline-secondary mr-2">
                                            <i className="fas fa-home mr-2"></i>
                                            Back to Home
                                        </Link>
                                        <Link to="/tourpackagelist" className="btn btn-outline-info">
                                            <i className="fas fa-map mr-2"></i>
                                            View Tour Packages
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }
}