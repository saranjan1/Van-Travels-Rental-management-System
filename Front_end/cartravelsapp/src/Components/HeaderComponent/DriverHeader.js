import React, { Component } from 'react'
import '../App.css'
import {Button, Nav, Navbar, NavDropdown} from 'react-bootstrap' 
import {Link} from "react-router-dom";
import * as actions from '../action/auth-action';
import {connect} from 'react-redux';
import logo from "../Assets/logo.JPG"
import AuthService from '../services/auth'

class DriverHeader extends Component {
    constructor(props){
        super(props);
        this.state = {
            navbarshow: "collapse navbar-collapse justify-content-end", 
            ShowStatus: false,
            driverInfo: null
        }
    }
 
    show(){
        if(!this.state.ShowStatus){
          this.setState({navbarshow: "collapse navbar-collapse justify-content-end show", ShowStatus: true})
        }else{
          this.setState({navbarshow: "collapse navbar-collapse justify-content-end", ShowStatus: false})
        }
    }

    componentDidMount() {
        this.loadDriverInfo();
    }

    loadDriverInfo = () => {
        const driverId = AuthService.finduserid();
        if (driverId) {
            // Load driver info for display
            fetch(`http://localhost:8010/api/v1/drivers/${driverId}`, {
                headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
                }
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    this.setState({ driverInfo: data.data });
                }
            })
            .catch(err => {
                console.error('Failed to load driver info:', err);
            });
        }
    }

    handleLogout = () => {
        // Clear authentication data
        localStorage.removeItem('token');
        sessionStorage.clear();
        
        // Dispatch logout action
        this.props.onUserLogout();
        
        // Redirect to login
        window.location.href = '/login';
    }

    render() {
        const { driverInfo } = this.state;
        const driverName = driverInfo ? driverInfo.name : AuthService.findusername() || 'Driver';
      
        return (
            <div className="MainDiv">
                <Navbar bg="dark" variant="dark" expand="lg" className="navbar-expand-lg">
                    <Navbar.Brand>
                        <Link to={'/driver/home'} className="linkcolor text-decoration-none">
                            <img alt="logo" src={logo} className="d-inline-block logoimg align-top"/>
                            <span className="cartarvels">VanGo Travels - Driver Portal</span>
                        </Link>
                    </Navbar.Brand>

                    <Navbar.Toggle aria-controls="basic-navbar-nav" onClick={this.show} />
                    
                    <Navbar.Collapse id="basic-navbar-nav" className={this.state.navbarshow}>
                        <Nav className="ml-auto">
                            {/* Driver Dashboard */}
                            <Nav.Link as={Link} to="/driver/home" className="text-light">
                                🏠 Dashboard
                            </Nav.Link>
                            
                            {/* Car Details */}
                            <Nav.Link as={Link} to="/carKilometerDetails" className="text-light">
                                🚗 Car Details
                            </Nav.Link>
                            
                            {/* Feedback */}
                            <Nav.Link as={Link} to="/driver/feedback" className="text-light">
                                💬 My Feedback
                            </Nav.Link>
                            
                            {/* Driver Info Dropdown */}
                            <NavDropdown 
                                title={`👤 ${driverName}`} 
                                id="driver-dropdown"
                                className="text-light"
                            >
                                <NavDropdown.Item as={Link} to="/driver/home">
                                    📊 Dashboard
                                </NavDropdown.Item>
                                <NavDropdown.Item as={Link} to="/carKilometerDetails">
                                    🚗 Vehicle Info
                                </NavDropdown.Item>
                                <NavDropdown.Item as={Link} to="/driver/feedback">
                                    💬 Feedback
                                </NavDropdown.Item>
                                <NavDropdown.Divider />
                                <NavDropdown.Item onClick={this.handleLogout}>
                                    🚪 Logout
                                </NavDropdown.Item>
                            </NavDropdown>
                            
                            {/* Logout Button */}
                            <Button 
                                variant="outline-danger" 
                                size="sm" 
                                className="ml-2"
                                onClick={this.handleLogout}
                            >
                                Logout
                            </Button>
                        </Nav>
                    </Navbar.Collapse>
                </Navbar>
            </div>
        )
    }
}

const mapStateToProps = (state) => {
    console.log('Inside DriverHeader Component ', state);
    return {
        authenticated: state.authReducer.authenticated
    }
}

const mapDispatchToProps = (dispatch) => {
    return {
        onUserLogout: (user) => dispatch(actions.login(false))
    }
}
         
export default connect(mapStateToProps, mapDispatchToProps)(DriverHeader);